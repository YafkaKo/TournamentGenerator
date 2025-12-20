<template>
  <div class="tournament-view-container">
    <el-card shadow="never" class="header-card">
      <template #header>
        <div class="header-content">
          <el-icon :size="32" color="var(--el-color-warning)">
            <TrophyBase />
          </el-icon>
          <h1>Генератор турнирной сетки</h1>
        </div>
      </template>
    </el-card>

    <el-card shadow="hover" class="teams-section">
      <template #header>
        <div class="teams-header">
          <el-icon><Team /></el-icon>
          <span class="teams-title">
            Выбранные команды
            <el-tag type="primary" size="small" class="team-count-tag">
              {{ TournamentStore.teamCount }}
            </el-tag>
          </span>
        </div>
      </template>

      <el-empty
        v-if="TournamentStore.teamCount === 0"
        description="Нет выбранных команд"
        image="https://shadow.elemecdn.com/app/element/hamburger.9cf7b091-55e9-11e9-a976-7f4d0b07eef6.png"
        class="empty-teams"
      >
        <template #image>
          <el-icon :size="80" color="var(--el-color-info-light-5)">
            <User />
          </el-icon>
        </template>
        <el-button type="primary" :icon="Plus" @click="$router.push('/')">
          Выбрать команды
        </el-button>
      </el-empty>

      <div v-else class="teams-list-container">
        <el-scrollbar class="teams-scrollbar">
          <div class="teams-grid">
            <el-card
              v-for="team in TournamentStore.ChoicedTeams"
              :key="team.ID"
              shadow="hover"
              class="team-card"
            >
              <div class="team-card-content">
                <el-avatar
                  :size="56"
                  :src="team['Прикрепите логотип команды']"
                  class="team-avatar"
                >
                  <span v-if="!team['Прикрепите логотип команды']" class="avatar-fallback">
                    {{ getTeamInitial(team['Укажите название команды']) }}
                  </span>
                </el-avatar>
                <div class="team-info">
                  <div class="team-name">
                    {{ team['Укажите название команды'] }}
                  </div>
                  <div class="team-meta">
                    <el-tag size="small" effect="plain" type="info">
                      ID: {{ team.ID }}
                    </el-tag>
                  </div>
                </div>
                <el-button
                  type="text"
                  :icon="Delete"
                  size="small"
                  circle
                  @click="removeTeam(team.ID)"
                  class="remove-button"
                />
              </div>
            </el-card>
          </div>
        </el-scrollbar>
      </div>

      <template #footer v-if="TournamentStore.teamCount > 0">
        <div class="teams-footer">
          <el-space wrap>
            <el-statistic
              :value="TournamentStore.teamCount"
              title="Команд"
              :precision="0"
            />
            <el-statistic
              :value="TournamentStore.selectedTeamsCount"
              title="Выбрано"
              :precision="0"
            />
            <el-button
              type="text"
              :icon="Delete"
              @click="clearAllTeams"
              :disabled="TournamentStore.teamCount === 0"
            >
              Очистить все
            </el-button>
          </el-space>
        </div>
      </template>
    </el-card>

    <TournamentBracket />
    <FileManager />
  </div>
</template>

<script setup>
import TournamentBracket from '@/components/TournamentBracket.vue'
import { useTournamentStore } from '@/stores/tournament'
import FileManager from './FileManager.vue'
import {
  TrophyBase,
  User,
  Plus,
  Delete
} from '@element-plus/icons-vue'

const TournamentStore = useTournamentStore()

const getTeamInitial = (teamName) => {
  return teamName ? teamName.charAt(0).toUpperCase() : '?'
}

const removeTeam = (teamId) => {
  TournamentStore.toggleTeamSelection(teamId, false)
}

const clearAllTeams = () => {
  TournamentStore.ChoicedTeams.forEach(team => {
    TournamentStore.toggleTeamSelection(team.ID, false)
  })
}
</script>

<style scoped lang="scss">
.tournament-view-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.header-card {
  border: 1px solid var(--el-border-color-light);

  :deep(.el-card__header) {
    padding: 24px;
    background: linear-gradient(135deg, var(--el-color-primary-light-9) 0%, var(--el-color-primary-light-7) 100%);
    border-bottom: 1px solid var(--el-border-color-lighter);
  }
}

.header-content {
  display: flex;
  align-items: center;
  gap: 16px;

  h1 {
    margin: 0;
    font-size: 28px;
    font-weight: 700;
    color: var(--el-text-color-primary);
    flex: 1;
  }
}

.teams-section {
  border: 1px solid var(--el-border-color-light);

  :deep(.el-card__header) {
    padding: 20px 24px;
    border-bottom: 1px solid var(--el-border-color-light);
  }

  :deep(.el-card__footer) {
    padding: 16px 24px;
    border-top: 1px solid var(--el-border-color-light);
    background: var(--el-fill-color-light);
  }
}

.teams-header {
  display: flex;
  align-items: center;
  gap: 12px;

  .el-icon {
    color: var(--el-color-primary);
    font-size: 20px;
  }

  .teams-title {
    font-size: 18px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .team-count-tag {
    font-weight: 700;
  }
}

.empty-teams {
  padding: 60px 0;

  :deep(.el-empty__image) {
    width: 120px;
    height: 120px;
  }

  :deep(.el-empty__description) {
    margin-top: 16px;
    font-size: 16px;
    color: var(--el-text-color-secondary);
  }
}

.teams-list-container {
  padding: 8px 4px;
}

.teams-scrollbar {
  max-height: 400px;

  :deep(.el-scrollbar__wrap) {
    padding: 8px;
  }
}

.teams-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 8px;
  justify-content: space-between;
  max-height: 200px;
}

.team-card {
  transition: all 0.3s ease;
  border: 1px solid var(--el-border-color-light);
  max-width: 160px;
  width: 100%;

  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--el-box-shadow-light);
  }

  :deep(.el-card__body) {
    padding: 16px;
  }
}

.team-card-content {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  text-align: center;
  gap: 16px;
  position: relative;
}

.team-avatar {
  flex-shrink: 0;

  .avatar-fallback {
    font-weight: 700;
    font-size: 20px;
    color: white;
  }
}

.team-info {
  flex: 1;
  min-width: 0;

  .team-name {
    font-weight: 600;
    font-size: 16px;
    color: var(--el-text-color-primary);
    margin-bottom: 8px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .team-meta {
    display: flex;
    gap: 8px;
  }
}

.remove-button {
  position: absolute;
  top: -8px;
  right: -8px;
  opacity: 0;
  transition: opacity 0.2s ease;

  .team-card:hover & {
    opacity: 1;
  }
}

.teams-footer {
  .el-statistic {
    text-align: center;
  }

  :deep(.el-statistic__number) {
    font-size: 24px;
    font-weight: 700;
  }

  :deep(.el-statistic__title) {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
}

@media (max-width: 768px) {
  .tournament-view-container {
    padding: 16px;
    gap: 16px;
  }

  .header-content {
    flex-direction: column;
    gap: 12px;
    text-align: center;

    h1 {
      font-size: 24px;
    }
  }


  .teams-scrollbar {
    max-height: 300px;
  }
}
</style>