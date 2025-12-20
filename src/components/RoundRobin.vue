<template>
  <div class="round-robin-container">
    <!-- Турнирная таблица -->
    <el-card shadow="hover" class="standings-card">
      <template #header>
        <div class="standings-header">
          <el-icon class="standings-icon" color="var(--el-color-primary)">
            <List />
          </el-icon>
          <div class="standings-title">
            <h3>Турнирная таблица</h3>
            <el-text type="info" size="small">
              {{ TournamentStore.bracket.standings?.length }} команд
            </el-text>
          </div>
          <el-space :size="8">
            <el-tag type="primary" effect="light">Круговая система</el-tag>
            <el-tag type="info" effect="plain">
              {{ TournamentStore.selectedFormat }}
            </el-tag>
          </el-space>
        </div>
      </template>

      <el-table
        :data="standings"
        :row-class-name="getRowClassName"
        size="large"
        stripe
        class="standings-table"
        @row-click="handleRowClick"
      >
        <el-table-column label="#" width="80" align="center" fixed>
          <template #default="{ $index }">
            <div class="position-cell">
              <el-tag
                :type="getPositionType($index)"
                :effect="$index < 4 ? 'dark' : 'plain'"
                size="small"
                class="position-tag"
              >
                {{ $index + 1 }}
              </el-tag>
              <el-icon
                v-if="$index === 0"
                color="var(--el-color-warning)"
                class="crown-icon"
              >
                <Trophy />
              </el-icon>
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="team" label="Команда" min-width="200" fixed>
          <template #default="{ row }">
            <div class="team-cell">
              <el-avatar
                :size="32"
                :src="row.team['Прикрепите логотип команды']"
                class="team-avatar"
              >
                <span v-if="!row.team['Прикрепите логотип команды']" class="avatar-fallback">
                  {{ getTeamInitial(row.team['Укажите название команды']) }}
                </span>
              </el-avatar>
              <div class="team-info">
                <div class="team-name">
                  {{ row.team['Укажите название команды'] || row.team.name }}
                </div>
                <el-text type="info" size="small">
                  ID: {{ row.team.ID }}
                </el-text>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="Статистика" align="center">
          <el-table-column prop="played" label="И" width="80" sortable />
          <el-table-column prop="wins" label="В" width="80" sortable>
            <template #default="{ row }">
              <el-tag type="success" size="small" effect="plain">
                {{ row.wins }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="draws" label="Н" width="80" sortable>
            <template #default="{ row }">
              <el-tag type="info" size="small" effect="plain">
                {{ row.draws }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="losses" label="П" width="80" sortable>
            <template #default="{ row }">
              <el-tag type="danger" size="small" effect="plain">
                {{ row.losses }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table-column>

        <el-table-column label="Очки" align="center">
          <el-table-column prop="scoreFor" label="З" width="90" sortable />
          <el-table-column prop="scoreAgainst" label="П" width="90" sortable />
          <el-table-column prop="difference" label="Р" width="90" sortable>
            <template #default="{ row }">
              <el-text
                :type="row.difference > 0 ? 'success' : row.difference < 0 ? 'danger' : 'info'"
                tag="strong"
              >
                {{ row.difference > 0 ? '+' : '' }}{{ row.difference }}
              </el-text>
            </template>
          </el-table-column>
        </el-table-column>

        <el-table-column prop="points" label="Очки" width="100" sortable align="center" fixed="right">
          <template #default="{ row }">
            <div class="points-cell">
              <el-text type="primary" size="large" tag="strong">
                {{ row.points }}
              </el-text>
              <el-progress
                v-if="maxPoints > 0"
                :percentage="(row.points / maxPoints) * 100"
                :color="getPointsColor(row.points, maxPoints)"
                :show-text="false"
                :stroke-width="4"
                class="points-progress"
              />
            </div>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <div class="standings-footer">
          <el-space wrap class="legend">
            <div class="legend-item">
              <div class="legend-color first-place"></div>
              <el-text size="small">1 место</el-text>
            </div>
            <div class="legend-item">
              <div class="legend-color top-place"></div>
              <el-text size="small">Топ-4</el-text>
            </div>
            <div class="legend-item">
              <div class="legend-color relegation-place"></div>
              <el-text size="small">Вылет</el-text>
            </div>
          </el-space>
          <el-button type="text" :icon="Download" @click="exportStandings">
            Экспорт таблицы
          </el-button>
        </div>
      </template>
    </el-card>

    <!-- Расписание матчей -->
    <el-card shadow="hover" class="matches-card">
      <template #header>
        <div class="matches-header">
          <el-icon class="matches-icon" color="var(--el-color-success)">
            <Calendar />
          </el-icon>
          <div class="matches-title">
            <h3>Расписание матчей</h3>
            <el-text type="info" size="small">
              {{ totalMatches }} матч{{ getMatchesEnding(totalMatches) }}, {{ rounds.length }} раунд{{ getMatchesEnding(rounds.length) }}
            </el-text>
          </div>
          <el-button type="primary" :icon="Filter" @click="toggleFilters" size="small">
            Фильтры
          </el-button>
        </div>
      </template>

      <el-collapse-transition>
        <div v-show="showFilters" class="filters-section">
          <el-space :size="16" wrap>
            <el-select
              v-model="filterStatus"
              placeholder="Статус матча"
              clearable
              size="small"
            >
              <el-option label="Все" value="" />
              <el-option label="Запланированные" value="scheduled" />
              <el-option label="Завершенные" value="completed" />
            </el-select>
            <el-select
              v-model="filterRound"
              placeholder="Раунд"
              clearable
              size="small"
            >
              <el-option
                v-for="round in rounds"
                :key="round.number"
                :label="`Раунд ${round.number}`"
                :value="round.number"
              />
            </el-select>
            <el-button type="info" :icon="Refresh" @click="resetFilters" size="small">
              Сбросить
            </el-button>
          </el-space>
        </div>
      </el-collapse-transition>

      <el-scrollbar class="rounds-scrollbar">
        <div class="rounds-container">
          <el-card
            v-for="round in filteredRounds"
            :key="round.number"
            shadow="never"
            class="round-card"
          >
            <template #header>
              <div class="round-header">
                <el-icon class="round-icon" color="var(--el-color-info)">
                  <Flag />
                </el-icon>
                <div class="round-title">
                  <h4>Раунд {{ round.number }}</h4>
                  <el-text type="info" size="small">
                    {{ round.matches.length }} матч{{ getMatchesEnding(round.matches.length) }}
                    ({{ getCompletedMatchesCount(round) }} завершено)
                  </el-text>
                </div>
                <el-progress
                  :percentage="calculateRoundProgress(round)"
                  :color="getProgressColor(round)"
                  :show-text="false"
                  :stroke-width="8"
                  class="round-progress"
                />
              </div>
            </template>

            <div class="matches-grid">
              <TournamentMatch
                v-for="match in round.matches"
                :key="match.id"
                :match="match"
                :format="TournamentStore.selectedFormat"
                class="match-item"
              />
            </div>
          </el-card>
        </div>
      </el-scrollbar>
    </el-card>
  </div>
</template>

<script setup>
import TournamentMatch from './TournamentMatch.vue'
import { computed, ref } from 'vue'
import { useTournamentStore } from '@/stores/tournament'
import {
  List,
  Trophy,
  Calendar,
  Filter,
  Refresh,
  Flag,
  Download
} from '@element-plus/icons-vue'

const props = defineProps({
  getRounds: {
    type: Function,
    required: true
  }
})

const TournamentStore = useTournamentStore()
const showFilters = ref(false)
const filterStatus = ref('')
const filterRound = ref('')

const standings = computed(() => {
  return TournamentStore.bracket?.standings || []
})

const rounds = computed(() => {
  if (!TournamentStore.bracket?.matches) {
    return []
  }
  return props.getRounds(TournamentStore.bracket.matches)
})

const filteredRounds = computed(() => {
  if (!filterStatus.value && !filterRound.value) return rounds.value

  return rounds.value.map(round => ({
    ...round,
    matches: round.matches.filter(match => {
      const statusMatch = !filterStatus.value || match.status === filterStatus.value
      const roundMatch = !filterRound.value || round.number === filterRound.value
      return statusMatch && roundMatch
    })
  })).filter(round => round.matches.length > 0)
})

const totalMatches = computed(() => {
  return rounds.value.reduce((total, round) => total + round.matches.length, 0)
})

const maxPoints = computed(() => {
  if (!standings.value.length) return 0
  return Math.max(...standings.value.map(s => s.points))
})

const getTeamInitial = (teamName) => {
  return teamName ? teamName.charAt(0).toUpperCase() : '?'
}

const getPositionType = (index) => {
  if (index === 0) return 'warning'
  if (index < 4) return 'success'
  if (index >= standings.value.length - 2) return 'danger'
  return 'info'
}

const getRowClassName = ({ rowIndex }) => {
  const classes = []
  if (rowIndex === 0) classes.push('first-place-row')
  if (rowIndex < 4) classes.push('top-place-row')
  if (rowIndex >= standings.value.length - 2) classes.push('relegation-place-row')
  return classes.join(' ')
}

const getPointsColor = (points, max) => {
  const percentage = (points / max) * 100
  if (percentage >= 80) return 'var(--el-color-success)'
  if (percentage >= 50) return 'var(--el-color-warning)'
  return 'var(--el-color-primary)'
}

const getMatchesEnding = (count) => {
  if (count % 10 === 1 && count % 100 !== 11) return ''
  if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 10 || count % 100 >= 20)) return 'а'
  return 'ей'
}

const getCompletedMatchesCount = (round) => {
  return round.matches.filter(match => match.status === 'completed').length
}

const calculateRoundProgress = (round) => {
  const completed = getCompletedMatchesCount(round)
  return Math.round((completed / round.matches.length) * 100)
}

const getProgressColor = (round) => {
  const progress = calculateRoundProgress(round)
  if (progress === 100) return 'var(--el-color-success)'
  if (progress >= 50) return 'var(--el-color-warning)'
  return 'var(--el-color-primary)'
}

const handleRowClick = (row) => {
  console.log('Клик по команде:', row.team)
}

const toggleFilters = () => {
  showFilters.value = !showFilters.value
}

const resetFilters = () => {
  filterStatus.value = ''
  filterRound.value = ''
}

const exportStandings = () => {
  console.log('Экспорт таблицы')
}
</script>

<style scoped lang="scss">
.round-robin-container {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.standings-card {
  :deep(.el-card__header) {
    padding: 20px;
    border-bottom: 1px solid var(--el-border-color-light);
  }

  :deep(.el-card__footer) {
    padding: 16px 20px;
    border-top: 1px solid var(--el-border-color-light);
    background: var(--el-fill-color-light);
  }
}

.standings-header {
  display: flex;
  align-items: center;
  gap: 16px;

  .standings-icon {
    font-size: 24px;
  }

  .standings-title {
    flex: 1;

    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }
  }
}

.standings-table {
  width: 100%;

  :deep(.el-table__row) {
    cursor: pointer;
    transition: background-color 0.2s ease;

    &:hover {
      background-color: var(--el-fill-color-light) !important;
    }

    &.first-place-row {
      background-color: var(--el-color-warning-light-9) !important;

      &:hover {
        background-color: var(--el-color-warning-light-8) !important;
      }
    }

    &.top-place-row {
      background-color: var(--el-color-success-light-9) !important;

      &:hover {
        background-color: var(--el-color-success-light-8) !important;
      }
    }

    &.relegation-place-row {
      background-color: var(--el-color-danger-light-9) !important;

      &:hover {
        background-color: var(--el-color-danger-light-8) !important;
      }
    }
  }

  :deep(.el-table__cell) {
    padding: 12px 0;
  }
}

.position-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  .position-tag {
    min-width: 36px;
    justify-content: center;
  }

  .crown-icon {
    font-size: 16px;
  }
}

.team-cell {
  display: flex;
  align-items: center;
  gap: 12px;

  .team-avatar {
    flex-shrink: 0;

    .avatar-fallback {
      font-weight: 600;
      color: white;
    }
  }

  .team-info {
    flex: 1;
    min-width: 0;

    .team-name {
      font-weight: 600;
      color: var(--el-text-color-primary);
      margin-bottom: 4px;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}

.points-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;

  .points-progress {
    width: 60px;
  }
}

.standings-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .legend {
    display: flex;
    gap: 16px;
  }

  .legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .legend-color {
    width: 12px;
    height: 12px;
    border-radius: 2px;

    &.first-place {
      background-color: var(--el-color-warning);
    }

    &.top-place {
      background-color: var(--el-color-success);
    }

    &.relegation-place {
      background-color: var(--el-color-danger);
    }
  }
}

.matches-card {
  :deep(.el-card__header) {
    padding: 20px;
    border-bottom: 1px solid var(--el-border-color-light);
  }
}

.matches-header {
  display: flex;
  align-items: center;
  gap: 16px;

  .matches-icon {
    font-size: 24px;
  }

  .matches-title {
    flex: 1;

    h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }
  }
}

.filters-section {
  padding: 0 20px 16px;
  border-bottom: 1px solid var(--el-border-color-light);
}

.rounds-scrollbar {

  :deep(.el-scrollbar__wrap) {
    padding: 20px;
  }
}

.rounds-container {
  display: flex;
  gap: 24px;
  margin-bottom: 15px;
}

.round-card {
  border: 1px solid var(--el-border-color-light);
  overflow: unset;

  :deep(.el-card__header) {
    padding: 16px;
    border-bottom: 1px solid var(--el-border-color-light);
  }

  :deep(.el-card__body) {
    padding: 16px;
  }
}

.round-header {
  display: flex;
  align-items: center;
  gap: 12px;

  .round-icon {
    flex-shrink: 0;
  }

  .round-title {
    flex: 1;

    h4 {
      margin: 0;
      font-size: 16px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }
  }

  .round-progress {
    width: 80px;
  }
}

.matches-grid {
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

@media (max-width: 768px) {
  .standings-footer {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
  }

  .rounds-container {
    grid-template-columns: 1fr;
  }

  :deep(.el-table) {
    font-size: 12px;
  }

  .team-cell {
    .team-avatar {
      display: none;
    }
  }
}
</style>