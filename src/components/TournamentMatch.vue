<template>
  <el-card
    shadow="always"
    :class="['match-card', props.match.completed ? 'completed' : '']"
  >
    <div class="match-content">
      <!-- Команда 1 -->
      <div
        :class="['team-container', props.match.winner === 'team1' ? 'winner' : '']"
        @click="handleTeamClick(props.match.team1)"
      >
        <div class="team-info">
          <el-avatar
            :size="32"
            :src="props.match.team1?.['Прикрепите логотип команды']"
            class="team-avatar"
          >
            <span v-if="!props.match.team1?.['Прикрепите логотип команды']" class="avatar-fallback">
              {{ getTeamAvatar(props.match.team1) }}
            </span>
          </el-avatar>
          <div class="team-details">
            <div class="team-name">
              {{ getTeamName(props.match.team1) }}
            </div>
            <el-tag
              v-if="props.match.team1TechnicalWin"
              type="warning"
              size="small"
              effect="plain"
            >
              Т/п
            </el-tag>
          </div>
        </div>
        <div class="team-score">
          <el-text :type="props.match.winner === 'team1' ? 'success' : 'info'" size="large" tag="strong">
            {{ props.match.score1 || 0 }}
          </el-text>
        </div>
      </div>

      <el-divider class="match-divider">
        <el-icon><Trophy /></el-icon>
      </el-divider>

      <!-- Команда 2 -->
      <div
        :class="['team-container', props.match.winner === 'team2' ? 'winner' : '']"
        @click="handleTeamClick(props.match.team2)"
      >
        <div class="team-info">
          <el-avatar
            :size="32"
            :src="props.match.team2?.['Прикрепите логотип команды']"
            class="team-avatar"
          >
            <span v-if="!props.match.team2?.['Прикрепите логотип команды']" class="avatar-fallback">
              {{ getTeamAvatar(props.match.team2) }}
            </span>
          </el-avatar>
          <div class="team-details">
            <div class="team-name">
              {{ getTeamName(props.match.team2) }}
            </div>
            <el-tag
              v-if="props.match.team2TechnicalWin"
              type="warning"
              size="small"
              effect="plain"
            >
              Т/п
            </el-tag>
          </div>
        </div>
        <div class="team-score">
          <el-text :type="props.match.winner === 'team2' ? 'success' : 'info'" size="large" tag="strong">
            {{ props.match.score2 || 0 }}
          </el-text>
        </div>
      </div>

      <!-- Кнопка редактирования -->
      <div class="match-actions">
        <el-button
          type="primary"
          :icon="Edit"
          circle
          size="small"
          @click="setIsModal(true)"
          class="edit-button"
        />
      </div>
    </div>

    <!-- Диалог редактирования -->
    <el-dialog
      v-model="isModal"
      :title="`Редактирование матча #${props.match.id}`"
      width="500px"
      class="redactor"
      append-to-body
    >
      <el-form :model="editedMatch" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="dialog-subtitle">Команда 1</div>
            <el-form-item label="Выберите команду">
              <el-select
                v-model="editedMatch.team1Id"
                placeholder="Выберите команду"
                size="large"
                class="team-select"
                @change="handleTeam1Change"
              >
                <el-option
                  v-for="team in TournamentStore.ChoicedTeams"
                  :key="team.ID"
                  :label="team['Укажите название команды']"
                  :value="team.ID"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="Счет">
              <el-input-number
                v-model="editedMatch.score1"
                :min="0"
                :max="maxScore"
                controls-position="right"
                size="large"
                class="score-input"
              />
            </el-form-item>
            <el-form-item>
              <el-checkbox
                v-model="editedMatch.team1technicalWin"
                size="large"
                :disabled="editedMatch.team2technicalWin"
              >
                Техническая победа
              </el-checkbox>
            </el-form-item>
          </el-col>

          <el-col :span="12">
            <div class="dialog-subtitle">Команда 2</div>
            <el-form-item label="Выберите команду">
              <el-select
                v-model="editedMatch.team2Id"
                placeholder="Выберите команду"
                size="large"
                class="team-select"
                @change="handleTeam2Change"
              >
                <el-option
                  v-for="team in TournamentStore.ChoicedTeams"
                  :key="team.ID"
                  :label="team['Укажите название команды']"
                  :value="team.ID"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="Счет">
              <el-input-number
                v-model="editedMatch.score2"
                :min="0"
                :max="maxScore"
                controls-position="right"
                size="large"
                class="score-input"
              />
            </el-form-item>
            <el-form-item>
              <el-checkbox
                v-model="editedMatch.team2technicalWin"
                size="large"
                :disabled="editedMatch.team1technicalWin"
              >
                Техническая победа
              </el-checkbox>
            </el-form-item>
          </el-col>
        </el-row>

        <el-alert
          v-if="editedMatch.team1technicalWin && editedMatch.team2technicalWin"
          title="Ошибка"
          type="error"
          description="Не может быть двух технических побед одновременно!"
          show-icon
          class="alert-message"
        />

        <el-alert
          v-if="showWinnerAlert"
          title="Внимание"
          type="warning"
          description="При завершенном матче должен быть определен победитель!"
          show-icon
          class="alert-message"
        />
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="setIsModal(false)" size="large">Отменить</el-button>
          <el-button type="primary" @click="saveMatch" size="large" :loading="saving">
            Сохранить
          </el-button>
        </span>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useTournamentStore } from '@/stores/tournament'
import { ElMessage } from 'element-plus'
import { Edit, Trophy } from '@element-plus/icons-vue'

const TournamentStore = useTournamentStore()
const props = defineProps({
  match: {
    type: Object,
    required: true,
  },
  format: {
    type: String,
    default: 'BO1',
  },
})

const isModal = ref(false)
const saving = ref(false)
const showWinnerAlert = ref(false)

const editedMatch = reactive({
  id: '',
  score1: 0,
  score2: 0,
  team1Id: null,
  team2Id: null,
  team1technicalWin: false,
  team2technicalWin: false,
})

const maxScore = computed(() => {
  return props.format === 'BO1' ? 1 : 2
})

const getTeamName = (team) => {
  if (!team || typeof team !== 'object') return 'TBD'
  return team['Укажите название команды'] || 'TBD'
}

const getTeamAvatar = (team) => {
  if (!team || typeof team !== 'object') return '?'
  const teamName = team['Укажите название команды']
  if (!teamName || typeof teamName !== 'string') return '?'
  return teamName.charAt(0) || '?'
}

const handleTeamClick = (team) => {
  if (team?.ID) {
    console.log('Клик по команде:', team.ID)
  }
}

const setIsModal = (value) => {
  if (value) {
    Object.assign(editedMatch, {
      id: props.match.id || '',
      score1: props.match.score1 || 0,
      score2: props.match.score2 || 0,
      team1Id: props.match.team1?.ID || null,
      team2Id: props.match.team2?.ID || null,
      team1technicalWin: props.match.team1TechnicalWin || false,
      team2technicalWin: props.match.team2TechnicalWin || false,
    })
    showWinnerAlert.value = false
  }
  isModal.value = value
}

const handleTeam1Change = (teamId) => {
  const team = TournamentStore.findTeamById(teamId)
  if (team) {
    editedMatch.team1Id = teamId
  }
}

const handleTeam2Change = (teamId) => {
  const team = TournamentStore.findTeamById(teamId)
  if (team) {
    editedMatch.team2Id = teamId
  }
}

const saveMatch = async () => {
  if (editedMatch.team1technicalWin && editedMatch.team2technicalWin) {
    ElMessage.error('Не может быть двух технических побед одновременно!')
    return
  }

  const isMatchCompleted = editedMatch.score1 > 0 || editedMatch.score2 > 0 ||
    editedMatch.team1technicalWin || editedMatch.team2technicalWin

  if (isMatchCompleted) {
    let hasWinner = false

    if (editedMatch.team1technicalWin) {
      hasWinner = true
    } else if (editedMatch.team2technicalWin) {
      hasWinner = true
    } else if (props.format === 'BO1') {
      if (editedMatch.score1 > editedMatch.score2 || editedMatch.score2 > editedMatch.score1) {
        hasWinner = true
      }
    } else {
      if (editedMatch.score1 === 2 || editedMatch.score2 === 2) {
        hasWinner = true
      }
    }

    if (!hasWinner) {
      showWinnerAlert.value = true
      return
    }
  }

  saving.value = true

  const updatedMatch = {
    id: editedMatch.id,
    score1: editedMatch.score1,
    score2: editedMatch.score2,
    team1: TournamentStore.findTeamById(editedMatch.team1Id),
    team2: TournamentStore.findTeamById(editedMatch.team2Id),
    team1TechnicalWin: editedMatch.team1technicalWin,
    team2TechnicalWin: editedMatch.team2technicalWin,
    status: isMatchCompleted ? 'completed' : 'scheduled',
    winner: calculateWinner(),
  }

  try {
    TournamentStore.updateMatch(props.match.id, updatedMatch)
    ElMessage.success('Матч успешно обновлен!')
    setIsModal(false)
  } catch (error) {
    ElMessage.error('Ошибка при сохранении матча')
  } finally {
    saving.value = false
  }
}

const calculateWinner = () => {
  if (editedMatch.team1technicalWin) return 'team1'
  if (editedMatch.team2technicalWin) return 'team2'
  if (props.format === 'BO1') {
    return editedMatch.score1 > editedMatch.score2 ? 'team1' :
           editedMatch.score2 > editedMatch.score1 ? 'team2' : ''
  } else {
    if (editedMatch.score1 === 2) return 'team1'
    if (editedMatch.score2 === 2) return 'team2'
    return ''
  }
}

watch(() => editedMatch.team1technicalWin, (newValue) => {
  if (newValue) {
    editedMatch.team2technicalWin = false
    editedMatch.score1 = 1
    editedMatch.score2 = 0
  }
})

watch(() => editedMatch.team2technicalWin, (newValue) => {
  if (newValue) {
    editedMatch.team1technicalWin = false
    editedMatch.score1 = 0
    editedMatch.score2 = 1
  }
})
</script>

<style scoped lang="scss">
:deep(.el-dialog) {
  z-index: 2001 !important; /* Выше чем у Element Plus по умолчанию (2000) */
}

:deep(.el-overlay) {
  z-index: 2000 !important;
}
.match-card {
  position: relative;
  min-width: 280px;
  max-width: 350px;
  transition: all 0.3s ease;
  border: 2px solid transparent;

  &.completed {
    border-color: var(--el-color-success-light-5);
    background: var(--el-color-success-light-9);

    .match-divider {
      :deep(.el-divider__text) {
        background: var(--el-color-success-light-9);
      }
    }
  }

  :deep(.el-card__body) {
    padding: 8px;
  }
}

.match-content {
  position: relative;
}

.team-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 8px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: var(--el-fill-color-light);
  }

  &.winner {
    background: var(--el-color-success-light-9);
    border: 1px solid var(--el-color-success-light-5);

    .team-name {
      font-weight: 700;
    }
  }
}

.team-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
}

.team-avatar {
  flex-shrink: 0;

  .avatar-fallback {
    font-weight: 600;
    color: white;
  }
}

.team-details {
  flex: 1;
  min-width: 0;

  .team-name {
    font-weight: 600;
    color: var(--el-text-color-primary);
    margin-bottom: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}

.team-score {
  flex-shrink: 0;
  font-size: 18px;
  font-weight: 700;
}

.match-divider {
  margin: 12px 0;

  :deep(.el-divider__text) {
    background: white;
    padding: 0 12px;

    .el-icon {
      color: var(--el-color-warning);
    }
  }
}

.match-actions {
  position: absolute;
  top: -8px;
  right: -8px;
  z-index: 10;

  .edit-button {
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }
}

.dialog-subtitle {
  font-weight: 600;
  font-size: 16px;
  color: var(--el-text-color-primary);
  margin-bottom: 16px;
  text-align: center;
}

.team-select {
  width: 100%;
}

.score-input {
  width: 100%;

  :deep(.el-input-number__decrease),
  :deep(.el-input-number__increase) {
    background: var(--el-fill-color-light);
  }
}

.alert-message {
  margin-top: 16px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 768px) {
  .match-card {
    min-width: auto;
    max-width: 100%;
  }
}
</style>