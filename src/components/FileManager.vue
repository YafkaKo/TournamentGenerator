<template>
  <el-card shadow="never" class="file-manager-card">
    <template #header>
      <div class="card-header">
        <el-icon><FolderOpened /></el-icon>
        <span>Управление файлами турнира</span>
      </div>
    </template>

    <el-space :size="16" wrap class="file-actions">
      <el-button
        type="success"
        :icon="Upload"
        @click="exportBracket"
        :disabled="!canExport"
        size="large"
        class="action-button"
      >
        Экспорт в файл
      </el-button>

      <el-button
        type="info"
        :icon="Download"
        @click="triggerImport"
        size="large"
        class="action-button"
      >
        Импорт из файла
      </el-button>

      <input
        ref="fileInput"
        type="file"
        accept=".tournament,.json"
        @change="handleFileImport"
        style="display: none"
      >

      <el-button
        v-if="hasQuickSave"
        type="warning"
        :icon="Lightning"
        @click="quickImport"
        size="large"
        class="action-button"
      >
        Быстрая загрузка
      </el-button>

      <el-button
        type="primary"
        :icon="Share"
        @click="generateShareLink"
        :disabled="!canExport"
        size="large"
        class="action-button"
      >
        Поделиться
      </el-button>
    </el-space>

    <el-divider>
      <el-icon><UploadFilled /></el-icon>
    </el-divider>

    <el-upload
      drag
      :auto-upload="false"
      :on-change="handleFileUpload"
      :show-file-list="false"
      accept=".tournament,.json"
      class="drop-zone-upload"
    >
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">
        Перетащите файл турнирной сетки сюда или <em>нажмите для загрузки</em>
      </div>
      <template #tip>
        <div class="el-upload__tip">
          Поддерживаются файлы .tournament и .json
        </div>
      </template>
    </el-upload>

    <div v-if="importHistory.length > 0" class="import-history">
      <el-divider>
        <el-icon><Clock /></el-icon>
        Недавние импорты
      </el-divider>

      <el-timeline>
        <el-timeline-item
          v-for="item in importHistory"
          :key="item.timestamp"
          :timestamp="formatDate(item.timestamp)"
          placement="top"
          @click="loadFromHistory(item)"
          class="history-item"
        >
          <el-card shadow="hover" class="history-card">
            <div class="history-content">
              <div class="history-name">
                <el-icon><Document /></el-icon>
                <span>{{ item.name }}</span>
              </div>
              <el-tag size="small" type="info">
                {{ formatRelativeTime(item.timestamp) }}
              </el-tag>
            </div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
    </div>
  </el-card>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTournamentStore } from '@/stores/tournament'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  FolderOpened,
  Upload,
  Download,
  Lightning,
  Share,
  UploadFilled,
  Clock,
  Document
} from '@element-plus/icons-vue'

const tournamentStore = useTournamentStore()
const fileInput = ref(null)
const importHistory = ref([])

const canExport = computed(() => tournamentStore.bracket && tournamentStore.teamCount > 0)
const hasQuickSave = computed(() => !!localStorage.getItem('tournament_quick_export'))

onMounted(() => {
  loadImportHistory()
  window.addEventListener('beforeunload', quickSave)
})

function loadImportHistory() {
  try {
    const history = JSON.parse(localStorage.getItem('tournament_import_history') || '[]')
    importHistory.value = history.slice(-5)
  } catch (error) {
    console.error('Ошибка загрузки истории:', error)
  }
}

function saveToImportHistory(name) {
  const historyItem = {
    name,
    timestamp: new Date().toISOString(),
    data: tournamentStore.quickExport()
  }

  let history = JSON.parse(localStorage.getItem('tournament_import_history') || '[]')
  history.unshift(historyItem)
  history = history.slice(0, 10)

  localStorage.setItem('tournament_import_history', JSON.stringify(history))
  loadImportHistory()
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatRelativeTime(isoString) {
  const date = new Date(isoString)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 60) return `${diffMins} мин. назад`
  if (diffHours < 24) return `${diffHours} ч. назад`
  if (diffDays < 7) return `${diffDays} дн. назад`
  return date.toLocaleDateString('ru-RU')
}

async function exportBracket() {
  try {
    const defaultName = tournamentStore.bracket.type === 'single-elimination'
      ? 'Олимпийская_система'
      : tournamentStore.bracket.type === 'double-elimination'
        ? 'Двойное_выбывание'
        : 'Круговая_система'

    const fileName = `${defaultName}_${tournamentStore.teamCount}команд_${Date.now()}.tournament`

    tournamentStore.exportBracketToFile(fileName)
    quickSave()

    ElMessage.success('Сетка успешно экспортирована!')
  } catch (error) {
    ElMessage.error(`Ошибка экспорта: ${error.message}`)
  }
}

function triggerImport() {
  fileInput.value.click()
}

async function handleFileImport(event) {
  const file = event.target.files[0]
  if (!file) return
  await processFileImport(file)
  event.target.value = ''
}

async function handleFileUpload(file) {
  await processFileImport(file.raw)
}

async function processFileImport(file) {
  try {
    await ElMessageBox.confirm(
      'Загрузить сетку из файла? Текущие данные будут перезаписаны.',
      'Подтверждение импорта',
      {
        confirmButtonText: 'Загрузить',
        cancelButtonText: 'Отмена',
        type: 'warning'
      }
    )

    await tournamentStore.importBracketFromFile(file)
    saveToImportHistory(file.name)
    quickSave()

    ElMessage.success('Сетка успешно загружена из файла!')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`Ошибка импорта: ${error.message}`)
    }
  }
}

function quickSave() {
  if (canExport.value) {
    tournamentStore.quickExport()
  }
}

async function quickImport() {
  try {
    await ElMessageBox.confirm(
      'Загрузить последнюю автосохраненную сетку?',
      'Быстрая загрузка',
      {
        confirmButtonText: 'Загрузить',
        cancelButtonText: 'Отмена'
      }
    )

    const result = tournamentStore.quickImport()
    if (result) {
      ElMessage.success('Сетка загружена из автосохранения!')
    } else {
      ElMessage.warning('Нет данных автосохранения')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('Ошибка быстрой загрузки')
    }
  }
}

async function generateShareLink() {
  try {
    const link = tournamentStore.generateShareableLink()

    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(link)
      ElMessage.success('Ссылка скопирована в буфер обмена!')
    } else {
      const textArea = document.createElement('textarea')
      textArea.value = link
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      ElMessage.success('Ссылка скопирована в буфер обмена!')
    }
  } catch (error) {
    ElMessage.error('Ошибка копирования ссылки')
  }
}

async function loadFromHistory(item) {
  try {
    await ElMessageBox.confirm(
      `Загрузить сетку "${item.name}"?`,
      'Загрузка из истории',
      {
        confirmButtonText: 'Загрузить',
        cancelButtonText: 'Отмена'
      }
    )

    const imported = JSON.parse(item.data)
    tournamentStore.restoreBracketFromImport(imported)
    ElMessage.success('Сетка загружена из истории!')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('Ошибка загрузки из истории')
    }
  }
}
</script>

<style scoped lang="scss">
.file-manager-card {
  margin: 20px 0;
  border: 1px solid var(--el-border-color-light);

  :deep(.el-card__header) {
    padding: 16px 20px;
    background: var(--el-fill-color-light);
    border-bottom: 1px solid var(--el-border-color-light);
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 600;
  font-size: 16px;
  color: var(--el-text-color-primary);

  .el-icon {
    font-size: 20px;
  }
}

.file-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  width: 100%;
}

.drop-zone-upload {
  margin: 24px 0;

  :deep(.el-upload) {
    width: 100%;
  }

  :deep(.el-upload-dragger) {
    padding: 40px 20px;
    border: 2px dashed var(--el-border-color);
    border-radius: 8px;
    background: var(--el-fill-color-light);

    &:hover {
      border-color: var(--el-color-primary);
    }
  }

  .el-icon--upload {
    font-size: 48px;
    color: var(--el-text-color-placeholder);
    margin-bottom: 16px;
  }

  .el-upload__text {
    font-size: 14px;
    color: var(--el-text-color-regular);
    margin-bottom: 8px;

    em {
      color: var(--el-color-primary);
      font-style: normal;
    }
  }

  .el-upload__tip {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
}

.import-history {
  margin-top: 24px;
}

.history-item {
  cursor: pointer;

  &:hover {
    .history-card {
      border-color: var(--el-color-primary);
      transform: translateX(4px);
    }
  }
}

.history-card {
  transition: all 0.3s ease;

  :deep(.el-card__body) {
    padding: 12px 16px;
  }
}

.history-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.history-name {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;

  span {
    font-weight: 500;
    font-size: 14px;
    color: var(--el-text-color-primary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .el-icon {
    color: var(--el-color-info);
    flex-shrink: 0;
  }
}

:deep(.el-divider__text) {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--el-text-color-secondary);

  .el-icon {
    font-size: 16px;
  }
}

@media (max-width: 768px) {
  .file-actions {
    flex-direction: column;

    .action-button {
      width: 100%;
    }
  }

  .history-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}
</style>