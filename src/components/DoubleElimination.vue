<template>
  <div class="double-elimination-container">
    <div class="brackets-section">
      <!-- Верхняя сетка -->
      <el-card shadow="hover" class="bracket-card winners-bracket">
        <template #header>
          <div class="bracket-header">
            <el-icon class="bracket-icon" color="var(--el-color-success)">
              <CaretTop />
            </el-icon>
            <div class="bracket-title">
              <h3>Верхняя сетка</h3>
              <el-text type="success" size="small">
                {{ getBracketStats(winnersRounds) }}
              </el-text>
            </div>
            <el-tag type="success" effect="light">Победители</el-tag>
          </div>
        </template>

        <el-scrollbar class="bracket-scrollbar">
          <div class="bracket-rounds">
            <div v-for="round in winnersRounds" :key="'w' + round.number" class="round-container">
              <el-card shadow="never" class="round-card">
                <template #header>
                  <div class="round-header">
                    <div class="round-title-section">
                      <el-icon class="round-icon" color="var(--el-color-success)">
                        <Star />
                      </el-icon>
                      <div class="round-title-content">
                        <h4>{{ getRoundTitle(round, winnersRounds) }}</h4>
                        <el-text type="info" size="small">
                          {{ round.matches.length }} матч{{ getMatchesEnding(round.matches.length) }}
                        </el-text>
                      </div>
                    </div>
                    <el-tag size="small" type="success" effect="plain">
                      Раунд {{ round.number }}
                    </el-tag>
                  </div>
                </template>

                <div class="matches-container">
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
                  </div>
                </template>
              </el-card>

              <div v-if="round.number < winnersRounds.length" class="round-connector">
                <el-icon :size="16" color="var(--el-color-success-light-3)">
                  <ArrowRight />
                </el-icon>
              </div>
            </div>
          </div>
        </el-scrollbar>
      </el-card>

      <!-- Нижняя сетка -->
      <el-card shadow="hover" class="bracket-card losers-bracket">
        <template #header>
          <div class="bracket-header">
            <el-icon class="bracket-icon" color="var(--el-color-danger)">
              <CaretBottom />
            </el-icon>
            <div class="bracket-title">
              <h3>Нижняя сетка</h3>
              <el-text type="danger" size="small">
                {{ getBracketStats(losersRounds) }}
              </el-text>
            </div>
            <el-tag type="danger" effect="light">Проигравшие</el-tag>
          </div>
        </template>

        <el-scrollbar class="bracket-scrollbar">
          <div class="bracket-rounds">
            <div v-for="round in losersRounds" :key="'l' + round.number" class="round-container">
              <el-card shadow="never" class="round-card">
                <template #header>
                  <div class="round-header">
                    <div class="round-title-section">
                      <el-icon class="round-icon" color="var(--el-color-danger)">
                        <Star />
                      </el-icon>
                      <div class="round-title-content">
                        <h4>{{ getRoundTitle(round, losersRounds) }}</h4>
                        <el-text type="info" size="small">
                          {{ round.matches.length }} матч{{ getMatchesEnding(round.matches.length) }}
                        </el-text>
                      </div>
                    </div>
                    <el-tag size="small" type="danger" effect="plain">
                      Раунд {{ round.number }}
                    </el-tag>
                  </div>
                </template>

                <div class="matches-container">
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
                  </div>
                </template>
              </el-card>

              <div v-if="round.number < losersRounds.length" class="round-connector">
                <el-icon :size="16" color="var(--el-color-danger-light-3)">
                  <ArrowRight />
                </el-icon>
              </div>
            </div>
          </div>
        </el-scrollbar>
      </el-card>
    </div>

    <!-- Гранд-финал -->
    <div v-if="TournamentStore.bracket.grandFinal" class="grand-final-section">
      <el-divider>
        <el-icon :size="24" color="var(--el-color-warning)">
          <Trophy />
        </el-icon>
        <span class="grand-final-title">Гранд-финал</span>
      </el-divider>

      <el-card shadow="always" class="grand-final-card">
        <div class="grand-final-content">
          <div class="final-info">
            <el-icon :size="32" color="var(--el-color-warning)">
              <Trophy />
            </el-icon>
            <div class="final-title">
              <h3>Решающий матч</h3>
              <el-text type="info" size="small">
                Определит абсолютного победителя
              </el-text>
            </div>
            <el-tag type="warning" size="large" effect="dark">
              ГРАНД-ФИНАЛ
            </el-tag>
          </div>

          <div class="final-match">
            <TournamentMatch
              :match="TournamentStore.bracket.grandFinal"
              :format="TournamentStore.selectedFormat"
              class="grand-final-match"
            />
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import TournamentMatch from './TournamentMatch.vue'
import { computed } from 'vue'
import { useTournamentStore } from '@/stores/tournament'
import {
  CaretTop,
  CaretBottom,
  Star,
  ArrowRight,
  Trophy
} from '@element-plus/icons-vue'

const props = defineProps({
  getRounds: {
    type: Function,
    required: true,
  },
})

const TournamentStore = useTournamentStore()

const losersRounds = computed(() => {
  if (!TournamentStore.bracket?.losersBracket) {
    return []
  }
  return props.getRounds(TournamentStore.bracket.losersBracket)
})

const winnersRounds = computed(() => {
  if (!TournamentStore.bracket?.winnersBracket) {
    return []
  }
  return props.getRounds(TournamentStore.bracket.winnersBracket)
})

const getRoundTitle = (round, rounds) => {
  if (round.number === rounds.length) return 'Финал'
  if (round.number === rounds.length - 1) return 'Полуфинал'
  return `Раунд ${round.number}`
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

const getProgressColor = (round) => {
  const progress = calculateRoundProgress(round)
  if (progress === 100) return 'var(--el-color-success)'
  if (progress >= 50) return 'var(--el-color-warning)'
  return 'var(--el-color-primary)'
}

const getBracketStats = (rounds) => {
  const totalMatches = rounds.reduce((total, round) => total + round.matches.length, 0)
  const completedMatches = rounds.reduce((total, round) => {
    return total + round.matches.filter(match => match.status === 'completed').length
  }, 0)
  return `${completedMatches}/${totalMatches} завершено`
}
</script>

<style scoped lang="scss">
.double-elimination-container {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.brackets-section {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.bracket-card {
  border: 2px solid transparent;

  :deep(.el-card__header) {
    padding: 20px;
    border-bottom: 1px solid var(--el-border-color-light);
  }

  :deep(.el-card__body) {
    padding: 0;
    display: flex;
    flex-direction: column;
  }
}

.winners-bracket {
  border-color: var(--el-color-success-light-5);

  :deep(.el-card__header) {
    background: var(--el-color-success-light-9);
  }
}

.losers-bracket {
  border-color: var(--el-color-danger-light-5);

  :deep(.el-card__header) {
    background: var(--el-color-danger-light-9);
  }
}

.bracket-header {
  display: flex;
  align-items: center;
  gap: 16px;

  .bracket-icon {
    font-size: 24px;
  }

  .bracket-title {
    flex: 1;

    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }
  }
}

.bracket-scrollbar {
  flex: 1;
  min-height: 300px;

  :deep(.el-scrollbar__wrap) {
    overflow-x: auto;
  }

  :deep(.el-scrollbar__view) {
    padding: 24px;
    display: flex;
  }
}

.bracket-rounds {
  display: flex;
  gap: 24px;
  align-items: flex-start;
}

.round-container {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.round-card {
  min-width: 300px;
  overflow: unset;

  :deep(.el-card__header) {
    padding: 16px;
    border-bottom: 1px solid var(--el-border-color-light);
  }

  :deep(.el-card__body) {
    padding: 16px;
  }

  :deep(.el-card__footer) {
    padding: 12px 16px;
    border-top: 1px solid var(--el-border-color-light);
  }
}

.round-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.round-title-section {
  display: flex;
  align-items: center;
  gap: 12px;

  .round-icon {
    flex-shrink: 0;
  }
}

.round-title-content {
  h4 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }
}

.matches-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.match-item {
  transition: transform 0.2s ease;
  overflow: unset;

  &:hover {
    transform: translateY(-2px);
  }
}

.round-connector {
  display: flex;
  align-items: center;
  height: 100%;
  min-height: 180px;
  opacity: 0.5;
}

.round-footer {
  .round-progress {
    width: 100%;
  }
}

.grand-final-section {
  margin-top: 16px;
}

.grand-final-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--el-color-warning);
  margin-left: 8px;
}

.grand-final-card {
  margin-top: 24px;
  border: 2px solid var(--el-color-warning-light-5);
  background: var(--el-color-warning-light-9);

  :deep(.el-card__body) {
    padding: 32px;
  }
}

.grand-final-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.final-info {
  display: flex;
  align-items: center;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;

  .final-title {
    text-align: center;

    h3 {
      margin: 0;
      font-size: 24px;
      font-weight: 700;
      color: var(--el-color-warning-dark-2);
    }
  }
}

.final-match {
  max-width: 400px;
  width: 100%;
  margin-bottom: 15px;
}

.grand-final-match {
  overflow: unset;
  :deep(.el-card) {
    border: 2px solid var(--el-color-warning);
  }
}

@media (max-width: 1200px) {
  .brackets-section {
    grid-template-columns: 1fr;
    gap: 24px;
  }

  .bracket-rounds {
    flex-direction: column;
    gap: 24px;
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
}
</style>