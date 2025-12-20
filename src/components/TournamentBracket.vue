<template>
  <div class="tournament-bracket-container">
    <BracketControls />

    <div v-if="TournamentStore.bracket" class="bracket-main-content">
      <el-card shadow="never" class="bracket-header-card">
        <template #header>
          <div class="bracket-header">
            <el-icon :size="24">
              <TrophyBase v-if="TournamentStore.bracket.type === 'single-elimination'" />
              <Trophy v-else-if="TournamentStore.bracket.type === 'double-elimination'" />
              <Medal v-else />
            </el-icon>
            <span class="bracket-title">
              {{ getBracketTitle() }}
            </span>
            <el-tag :type="getBracketStatusType()" effect="light" round>
              {{ TournamentStore.teamCount }} команд
            </el-tag>
          </div>
        </template>

        <el-scrollbar class="bracket-scrollbar">
          <div class="bracket-content">
            <SingleElimination
              v-if="TournamentStore.bracket.type === 'single-elimination'"
              :getRounds="getRounds"
            />
            <DoubleElimination
              v-else-if="TournamentStore.bracket.type === 'double-elimination'"
              :getRounds="getRounds"
            />
            <RoundRobin
              v-else-if="TournamentStore.bracket.type === 'round-robin'"
              :getRounds="getRounds"
            />
          </div>
        </el-scrollbar>
      </el-card>
    </div>

    <div v-else-if="TournamentStore.isValidTeamCount" class="no-bracket-placeholder">
      <el-empty
        description="Нажмите 'Сгенерировать сетку' для создания турнирной сетки"
        image="https://shadow.elemecdn.com/app/element/hamburger.9cf7b091-55e9-11e9-a976-7f4d0b07eef6.png"
      >
        <template #image>
          <el-icon :size="100" color="var(--el-color-info-light-5)">
            <Grid />
          </el-icon>
        </template>

        <el-button type="primary" :icon="MagicStick" @click="TournamentStore.generateBracket">
          Сгенерировать сетку
        </el-button>
      </el-empty>
    </div>

    <div v-else class="invalid-team-count">
      <el-result
        icon="warning"
        title="Неверное количество команд"
        :sub-title="`Для генерации сетки требуется от ${TournamentStore.minTeams} до ${TournamentStore.maxTeams} команд`"
      >
        <template #extra>
          <el-button type="primary" @click="$router.push('/')">
            Выбрать команды
          </el-button>
        </template>
      </el-result>
    </div>
  </div>
</template>

<script setup>
import { useTournamentStore } from '@/stores/tournament'
import BracketControls from './BracketControls.vue'
import SingleElimination from './SingleElimination.vue'
import DoubleElimination from './DoubleElimination.vue'
import RoundRobin from './RoundRobin.vue'
import {
  TrophyBase,
  Trophy,
  Medal,
  Grid,
  MagicStick
} from '@element-plus/icons-vue'

const TournamentStore = useTournamentStore()

const getRounds = (matches) => {
  if (!matches) return []

  const rounds = {}
  matches.forEach((match) => {
    if (!rounds[match.round]) {
      rounds[match.round] = []
    }
    rounds[match.round].push(match)
  })

  return Object.keys(rounds)
    .map((roundNumber) => ({
      number: parseInt(roundNumber),
      matches: rounds[roundNumber],
    }))
    .sort((a, b) => a.number - b.number)
}

const getBracketTitle = () => {
  const titles = {
    'single-elimination': 'Олимпийская система (Single Elimination)',
    'double-elimination': 'Двойное выбывание (Double Elimination)',
    'round-robin': 'Круговая система (Round Robin)'
  }
  return titles[TournamentStore.bracket.type] || 'Турнирная сетка'
}

const getBracketStatusType = () => {
  const types = {
    'single-elimination': 'success',
    'double-elimination': 'warning',
    'round-robin': 'info'
  }
  return types[TournamentStore.bracket.type] || 'info'
}
</script>

<style scoped lang="scss">
.tournament-bracket-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px;
  background: var(--el-fill-color-light);
  min-height: calc(100vh - 60px);
}

.bracket-main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.bracket-header-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  border: 1px solid var(--el-border-color-light);

  :deep(.el-card__header) {
    padding: 16px 24px;
    background: var(--el-fill-color-light);
    border-bottom: 1px solid var(--el-border-color-light);
  }

  :deep(.el-card__body) {
    flex: 1;
    padding: 0;
    display: flex;
    flex-direction: column;
    overflow: unset;
  }
}

.bracket-header {
  display: flex;
  align-items: center;
  gap: 12px;

  .el-icon {
    color: var(--el-color-warning);
  }

  .bracket-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    flex: 1;
  }
}

.bracket-scrollbar {
  flex: 1;
  overflow: hidden;

  :deep(.el-scrollbar__wrap) {
    overflow-x: auto;
    overflow-y: hidden;
  }

  :deep(.el-scrollbar__view) {
    min-height: 100%;
    display: flex;
  }
}

.bracket-content {
  flex: 1;
  min-width: min-content;
  padding: 24px;
  display: flex;
  gap: 40px;
}

.no-bracket-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 12px;
  border: 1px solid var(--el-border-color-light);
  padding: 60px 20px;

  :deep(.el-empty) {
    flex-direction: column;
  }

  :deep(.el-empty__image) {
    width: 120px;
    height: 120px;
    margin-bottom: 20px;
  }

  :deep(.el-empty__description) {
    margin-top: 0;
    margin-bottom: 24px;
    font-size: 16px;
    color: var(--el-text-color-regular);
  }
}

.invalid-team-count {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 12px;
  border: 1px solid var(--el-border-color-light);
  padding: 60px 20px;

  :deep(.el-result) {
    padding: 0;
  }

  :deep(.el-result__icon) {
    svg {
      width: 80px;
      height: 80px;
    }
  }

  :deep(.el-result__title) {
    font-size: 20px;
    margin-top: 16px;
  }

  :deep(.el-result__subtitle) {
    font-size: 14px;
    margin-top: 8px;
    color: var(--el-text-color-secondary);
  }

  :deep(.el-result__extra) {
    margin-top: 20px;
  }
}

@media (max-width: 768px) {
  .tournament-bracket-container {
    padding: 12px;
  }

  .bracket-content {
    padding: 16px;
    gap: 20px;
  }

  .bracket-header {
    flex-wrap: wrap;

    .bracket-title {
      font-size: 16px;
    }
  }
}
</style>