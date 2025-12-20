<template>
  <el-dialog
    v-model="isModal"
    title="Редактирование матча"
    width="600px"
    :before-close="handleClose"
  >
    <el-form :model="editedMatch" label-position="top">
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="dialog-title">Участник</div>
        </el-col>
        <el-col :span="8">
          <div class="dialog-title">Счет</div>
        </el-col>
        <el-col :span="8">
          <div class="dialog-title">Т/п</div>
        </el-col>
      </el-row>

      <el-row :gutter="20" class="team-row">
        <el-col :span="8">
          <el-form-item>
            <el-input
              v-model="editedMatch.team1.name"
              :placeholder="match.team1?.name || 'Команда 1'"
              size="large"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item>
            <el-input-number
              v-model="editedMatch.team1.score"
              :min="0"
              controls-position="right"
              size="large"
              class="score-input"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item>
            <el-checkbox
              v-model="editedMatch.team1.technicalWin"
              size="large"
              class="tech-checkbox"
            >
              Тех. победа
            </el-checkbox>
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20" class="team-row">
        <el-col :span="8">
          <el-form-item>
            <el-input
              v-model="editedMatch.team2.name"
              :placeholder="match.team2?.name || 'Команда 2'"
              size="large"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item>
            <el-input-number
              v-model="editedMatch.team2.score"
              :min="0"
              controls-position="right"
              size="large"
              class="score-input"
            />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item>
            <el-checkbox
              v-model="editedMatch.team2.technicalWin"
              size="large"
              class="tech-checkbox"
            >
              Тех. победа
            </el-checkbox>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose" size="large">Отменить</el-button>
        <el-button type="primary" @click="saveMatch" size="large">Сохранить</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { defineProps, defineEmits, ref, watch } from 'vue'

const props = defineProps({
  isModal: Boolean,
  match: Object
})

const emit = defineEmits(['update:isModal', 'save'])

const editedMatch = ref({
  team1: { name: '', score: 0, technicalWin: false },
  team2: { name: '', score: 0, technicalWin: false }
})

watch(() => props.match, (newMatch) => {
  if (newMatch) {
    editedMatch.value = {
      team1: { ...editedMatch.value.team1, ...newMatch.team1 },
      team2: { ...editedMatch.value.team2, ...newMatch.team2 }
    }
  }
}, { immediate: true })

const handleClose = () => {
  emit('update:isModal', false)
}

const saveMatch = () => {
  emit('save', editedMatch.value)
  handleClose()
}
</script>

<style lang="scss" scoped>
.dialog-title {
  text-align: center;
  font-weight: 600;
  font-size: 16px;
  color: var(--el-text-color-primary);
  margin-bottom: 12px;
  padding: 8px;
  background: var(--el-fill-color-light);
  border-radius: 4px;
}

.team-row {
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
}

.score-input {
  width: 100%;

  :deep(.el-input-number__decrease),
  :deep(.el-input-number__increase) {
    background: var(--el-fill-color-light);
  }
}

.tech-checkbox {
  width: 100%;
  justify-content: center;

  :deep(.el-checkbox__label) {
    font-weight: 500;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-dialog__header) {
  border-bottom: 1px solid var(--el-border-color-light);
  margin-right: 0;
}

:deep(.el-form-item) {
  margin-bottom: 0;
}
</style>