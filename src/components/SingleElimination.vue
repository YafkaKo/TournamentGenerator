<template>
  <div class="single-elimination-container">
    <div class="bracket-rounds">
      <div v-for="round in rounds" :key="round.number" class="round-container">
        <el-card shadow="hover" class="round-card">
          <template #header>
            <div class="round-header">
              <el-icon class="round-icon">
                <Trophy v-if="isFinalRound(round)" />
                <SemiSelect v-else-if="isSemiFinalRound(round)" />
                <Position v-else />
              </el-icon>
              <div class="round-title">
                <h3>{{ getRoundTitle(round) }}</h3>
                <el-text type="info" size="small">
                  {{ round.matches.length }} матч{{ getMatchesEnding(round.matches.length) }}
                </el-text>
              </div>
              <el-tag :type="getRoundTagType(round)" effect="plain" size="small">
                Раунд {{ round.number }}
              </el-tag>
            </div>
          </template>

          <el-scrollbar class="round-scrollbar" v-if="round.matches.length > 8">
            <div class="matches-container">
              <TournamentMatch
                v-for="match in round.matches"
                :key="match.id"
                :match="match"
                :format="TournamentStore.selectedFormat"
                class="match-item"
              />
            </div>
          </el-scrollbar>

          <div v-else class="matches-container">
            <TournamentMatch
              v-for="match in round.matches"
              :key="match.id"
              :match="match"
              :format="TournamentStore.selectedFormat"
              class="match-item"
            />
          </div>

          <template #footer v-if="hasCompletedMatches(round)">
            <div class="round-footer">
              <el-progress
                :percentage="calculateRoundProgress(round)"
                :color="getProgressColor(round)"
                :show-text="false"
                class="round-progress"
              />
              <el-text type="info" size="small">
                {{ getCompletedMatchesCount(round) }}/{{ round.matches.length }} завершено
              </el-text>
            </div>
          </template>
        </el-card>

        <!-- Стрелка между раундами -->
        <div v-if="round.number < rounds.length" class="round-connector">
          <el-icon :size="20" color="var(--el-color-info-light-3)">
            <ArrowRight />
          </el-icon>
        </div>
      </div>
    </div>

    <!-- Информация о турнире -->
    <div class="tournament-info">
      <el-alert
        :title="getTournamentInfoTitle()"
        :type="getTournamentInfoType()"
        :closable="false"
        show-icon
        class="tournament-alert"
      >
        <template #default>
          <div class="alert-content">
            <div class="alert-stats">
              <div class="stat-item">
                <div class="stat-value">{{ totalMatches }}</div>
                <div class="stat-label">Всего матчей</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ completedMatches }}</div>
                <div class="stat-label">Завершено</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ currentRoundNumber }}</div>
                <div class="stat-label">Текущий раунд</div>
              </div>
            </div>
          </div>
        </template>
      </el-alert>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTournamentStore } from '@/stores/tournament'
import TournamentMatch from './TournamentMatch.vue'
import {
  Trophy,
  SemiSelect,
  Position,
  ArrowRight
} from '@element-plus/icons-vue'

const props = defineProps({
  getRounds: {
    type: Function,
    required: true
  }
})

const TournamentStore = useTournamentStore()

const rounds = computed(() => {
  if (!TournamentStore.bracket?.matches) {
    return []
  }
  return props.getRounds(TournamentStore.bracket.matches)
})

const totalMatches = computed(() => {
  return rounds.value.reduce((total, round) => total + round.matches.length, 0)
})

const completedMatches = computed(() => {
  return rounds.value.reduce((total, round) => {
    return total + round.matches.filter(match => match.status === 'completed').length
  }, 0)
})

const currentRoundNumber = computed(() => {
  const incompleteRound = rounds.value.find(round =>
    round.matches.some(match => match.status !== 'completed')
  )
  return incompleteRound?.number || rounds.value.length
})

const isFinalRound = (round) => {
  return round.number === rounds.value.length
}

const isSemiFinalRound = (round) => {
  return round.number === rounds.value.length - 1
}

const getRoundTitle = (round) => {
  if (isFinalRound(round)) return 'Финал'
  if (isSemiFinalRound(round)) return 'Полуфинал'
  return `Раунд ${round.number}`
}

const getRoundTagType = (round) => {
  if (isFinalRound(round)) return 'danger'
  if (isSemiFinalRound(round)) return 'warning'
  return 'info'
}

const getMatchesEnding = (count) => {
  if (count % 10 === 1 && count % 100 !== 11) return ''
  if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 10 || count % 100 >= 20)) return 'а'
  return 'ей'
}

const hasCompletedMatches = (round) => {
  return round.matches.some(match => match.status === 'completed')
}

const calculateRoundProgress = (round) => {
  const completed = round.matches.filter(match => match.status === 'completed').length
  return Math.round((completed / round.matches.length) * 100)
}

const getCompletedMatchesCount = (round) => {
  return round.matches.filter(match => match.status === 'completed').length
}

const getProgressColor = (round) => {
  const progress = calculateRoundProgress(round)
  if (progress === 100) return 'var(--el-color-success)'
  if (progress >= 50) return 'var(--el-color-warning)'
  return 'var(--el-color-primary)'
}

const getTournamentInfoTitle = () => {
  const progress = Math.round((completedMatches.value / totalMatches.value) * 100)
  if (progress === 0) return 'Турнир начался'
  if (progress === 100) return 'Турнир завершен'
  return `Турнир в процессе: ${progress}%`
}

const getTournamentInfoType = () => {
  const progress = Math.round((completedMatches.value / totalMatches.value) * 100)
  if (progress === 100) return 'success'
  if (progress >= 50) return 'warning'
  return 'info'
}
</script>

<style scoped lang="scss">
.single-elimination-container {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.bracket-rounds {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 8px 0;

  &::-webkit-scrollbar {
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: var(--el-fill-color-light);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--el-border-color);
    border-radius: 3px;
  }
}

.round-container {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.round-card {
  min-width: 320px;
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: unset;

  :deep(.el-card__header) {
    padding: 16px;
    border-bottom: 1px solid var(--el-border-color-light);
  }

  :deep(.el-card__body) {
    flex: 1;
    padding: 16px;
    display: flex;
    flex-direction: column;
  }

  :deep(.el-card__footer) {
    padding: 12px 16px;
    border-top: 1px solid var(--el-border-color-light);
  }
}

.round-header {
  display: flex;
  align-items: center;
  gap: 12px;

  .round-icon {
    color: var(--el-color-warning);
    font-size: 20px;
  }

  .round-title {
    flex: 1;

    h3 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      line-height: 1.2;
    }
  }
}

.round-scrollbar {
  flex: 1;
  max-height: 600px;

  :deep(.el-scrollbar__wrap) {
    overflow-x: hidden;
  }
}

.matches-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

.match-item {
  transition: all 0.2s ease;
  overflow: unset;

  &:hover {
    transform: translateY(-2px);
  }
}

.round-footer {
  display: flex;
  align-items: center;
  gap: 12px;

  .round-progress {
    flex: 1;
  }
}

.round-connector {
  display: flex;
  align-items: center;
  height: 100%;
  min-height: 200px;
  opacity: 0.5;
}

.tournament-info {
  margin-top: 16px;
}

.tournament-alert {
  :deep(.el-alert__content) {
    width: 100%;
  }
}

.alert-content {
  width: 100%;
}

.alert-stats {
  display: flex;
  justify-content: space-around;
  gap: 20px;
  margin-top: 8px;
}

.stat-item {
  text-align: center;
  min-width: 80px;

  .stat-value {
    font-size: 24px;
    font-weight: 700;
    color: var(--el-text-color-primary);
    line-height: 1;
  }

  .stat-label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    margin-top: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
}

@media (max-width: 768px) {
  .bracket-rounds {
    flex-direction: column;
    align-items: stretch;
    gap: 24px;
    overflow-x: visible;
  }

  .round-container {
    flex-direction: column;
    gap: 12px;
  }

  .round-card {
    min-width: auto;
    width: 100%;

  }

  .round-connector {
    height: 40px;
    min-height: auto;
    justify-content: center;

    .el-icon {
      transform: rotate(90deg);
    }
  }

  .alert-stats {
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }
}
</style>