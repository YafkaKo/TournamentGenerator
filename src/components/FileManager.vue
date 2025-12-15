<template>
  <div class="file-manager">
    <div class="file-actions">
      <button @click="exportBracket" :disabled="!canExport" class="export-btn">
        <i>📤</i> Экспорт в файл
      </button>

      <button @click="triggerImport" class="import-btn">
        <i>📥</i> Импорт из файла
      </button>

      <input
        ref="fileInput"
        type="file"
        accept=".tournament,.json"
        @change="handleFileImport"
        style="display: none"
      >

      <button
        v-if="hasQuickSave"
        @click="quickImport"
        class="quick-import-btn"
        title="Загрузить последний автосохраненный вариант"
      >
        <i>⚡</i> Быстрая загрузка
      </button>

      <button
        @click="generateShareLink"
        :disabled="!canExport"
        class="share-btn"
        title="Создать ссылку для быстрого доступа"
      >
        <i>🔗</i> Поделиться
      </button>
    </div>

    <!-- Drag & Drop зона -->
    <div
      class="drop-zone"
      @dragover.prevent="onDragOver"
      @dragleave.prevent="onDragLeave"
      @drop.prevent="onDrop"
      :class="{ 'dragover': isDragging }"
      v-show="showDropZone"
    >
      <div class="drop-content">
        <i>📁</i>
        <p>Перетащите файл турнирной сетки сюда</p>
        <p class="drop-hint">Поддерживаются файлы .tournament и .json</p>
      </div>
    </div>

    <!-- История импорта -->
    <div v-if="importHistory.length > 0" class="import-history">
      <h4>Недавние импорты:</h4>
      <div class="history-list">
        <div
          v-for="item in importHistory"
          :key="item.timestamp"
          class="history-item"
          @click="loadFromHistory(item)"
        >
          <span>{{ item.name }}</span>
          <small>{{ formatDate(item.timestamp) }}</small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useTournamentStore } from '@/stores/tournament'

const tournamentStore = useTournamentStore()
const fileInput = ref(null)
const isDragging = ref(false)
const showDropZone = ref(false)
const importHistory = ref([])

const canExport = computed(() => tournamentStore.bracket && tournamentStore.teamCount > 0)
const hasQuickSave = computed(() => !!localStorage.getItem('tournament_quick_export'))

onMounted(() => {
  loadImportHistory()

  // Автосохранение при разгрузке страницы
  window.addEventListener('beforeunload', quickSave)
})

function loadImportHistory() {
  try {
    const history = JSON.parse(localStorage.getItem('tournament_import_history') || '[]')
    importHistory.value = history.slice(-5) // Последние 5 импортов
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
  history = history.slice(0, 10) // Храним только 10 последних

  localStorage.setItem('tournament_import_history', JSON.stringify(history))
  loadImportHistory()
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Экспорт
async function exportBracket() {
  try {
    const defaultName = tournamentStore.bracket.type === 'single-elimination'
      ? 'Олимпийская_система'
      : tournamentStore.bracket.type === 'double-elimination'
        ? 'Двойное_выбывание'
        : 'Круговая_система'

    const fileName = `${defaultName}_${tournamentStore.teamCount}команд_${Date.now()}.tournament`

    tournamentStore.exportBracketToFile(fileName)

    // Автосохранение
    quickSave()

    alert('Сетка успешно экспортирована!')
  } catch (error) {
    alert(`Ошибка экспорта: ${error.message}`)
  }
}

// Импорт
function triggerImport() {
  fileInput.value.click()
}

async function handleFileImport(event) {
  const file = event.target.files[0]
  if (!file) return

  await processFileImport(file)
  event.target.value = '' // Сбрасываем input
}

async function onDrop(event) {
  isDragging.value = false
  showDropZone.value = false

  const file = event.dataTransfer.files[0]
  if (!file) return

  if (!file.name.match(/\.(tournament|json)$/i)) {
    alert('Пожалуйста, выберите файл с расширением .tournament или .json')
    return
  }

  await processFileImport(file)
}

async function processFileImport(file) {
  try {
    if (!confirm('Загрузить сетку из файла? Текущие данные будут перезаписаны.')) {
      return
    }

    await tournamentStore.importBracketFromFile(file)

    // Сохраняем в историю
    saveToImportHistory(file.name)

    // Автосохранение
    quickSave()

    alert('Сетка успешно загружена из файла!')
  } catch (error) {
    alert(`Ошибка импорта: ${error.message}`)
  }
}

function onDragOver() {
  isDragging.value = true
  showDropZone.value = true
}

function onDragLeave() {
  isDragging.value = false
  setTimeout(() => {
    if (!isDragging.value) {
      showDropZone.value = false
    }
  }, 100)
}

// Быстрые функции
function quickSave() {
  if (canExport.value) {
    tournamentStore.quickExport()
  }
}

function quickImport() {
  if (!confirm('Загрузить последнюю автосохраненную сетку?')) return

  const result = tournamentStore.quickImport()
  if (result) {
    alert('Сетка загружена из автосохранения!')
  } else {
    alert('Нет данных автосохранения')
  }
}

// Поделиться
async function generateShareLink() {
  try {
    const link = tournamentStore.generateShareableLink()

    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(link)
      alert('Ссылка скопирована в буфер обмена!')
    } else {
      // Fallback для старых браузеров
      const textArea = document.createElement('textarea')
      textArea.value = link
      document.body.appendChild(textArea)
      textArea.select()
      document.execCommand('copy')
      document.body.removeChild(textArea)
      alert('Ссылка скопирована в буфер обмена!')
    }
  } catch (error) {
    console.error('Ошибка копирования:', error)
  }
}

// Загрузка из истории
function loadFromHistory(item) {
  if (!confirm(`Загрузить сетку "${item.name}"?`)) return

  try {
    const imported = JSON.parse(item.data)
    tournamentStore.restoreBracketFromImport(imported)
    alert('Сетка загружена из истории!')
  } catch (error) {
    alert('Ошибка загрузки из истории')
  }
}
</script>

<style scoped>
.file-manager {
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #dee2e6;
  margin: 20px 0;
}

.file-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

button {
  padding: 10px 16px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: white;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s;
}

button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.export-btn {
  background: #28a745;
  color: white;
  border-color: #28a745;
}

.import-btn {
  background: #17a2b8;
  color: white;
  border-color: #17a2b8;
}

.quick-import-btn {
  background: #ffc107;
  color: #212529;
  border-color: #ffc107;
}

.share-btn {
  background: #6f42c1;
  color: white;
  border-color: #6f42c1;
}

.drop-zone {
  border: 2px dashed #adb5bd;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  margin: 16px 0;
  background: white;
  transition: all 0.3s;
}

.drop-zone.dragover {
  border-color: #007bff;
  background: #e7f1ff;
}

.drop-content i {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.7;
}

.drop-content p {
  margin: 8px 0;
  color: #495057;
}

.drop-hint {
  font-size: 12px;
  color: #6c757d;
}

.import-history {
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #dee2e6;
}

.import-history h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #495057;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background: white;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.history-item:hover {
  background: #f8f9fa;
  border-color: #007bff;
}

.history-item span {
  font-size: 13px;
  font-weight: 500;
}

.history-item small {
  font-size: 11px;
  color: #6c757d;
}
</style>