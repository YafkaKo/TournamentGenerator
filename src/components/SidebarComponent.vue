<template>
  <el-aside class="sidebar-container" width="400px">
    <el-card shadow="never" class="sidebar-card">
      <!-- Заголовок -->
      <template #header>
        <div class="sidebar-header">
          <h2 class="sidebar-title">
            <el-icon><Select /></el-icon>
            Выберите команды из заявок
          </h2>
        </div>
      </template>

      <!-- Контент карточки -->
      <div class="card-content">
        <!-- Кнопка добавления всех команд -->
        <div class="sidebar-actions">
          <el-button
            type="primary"
            :icon="CirclePlus"
            @click="tournamentStore.addAllTeams()"
            class="full-width-button"
            size="large"
          >
            Добавить все команды
          </el-button>
        </div>

        <!-- Список команд со скроллом -->
        <el-scrollbar class="teams-scrollbar">
          <el-space direction="vertical" :size="16" class="teams-list" fill>
            <el-card
              v-for="team in tournamentStore.TeamsCS2"
              :key="team.ID"
              shadow="hover"
              class="team-card"
              :class="{ 'team-selected': tournamentStore.isTeamSelected(team.ID) }"
            >
              <div class="team-content">
                <!-- Левая часть: аватар и название -->
                <div class="team-info" @click="goToTeamPage(team.ID)">
                  <el-avatar
                    :size="50"
                    :src="team['Прикрепите логотип команды']"
                    class="team-avatar"
                  >
                    <span v-if="!team['Прикрепите логотип команды']" class="avatar-fallback">
                      {{ getFirstLetter(team['Укажите название команды']) }}
                    </span>
                  </el-avatar>

                  <div class="team-details">
                    <div class="team-name">
                      {{ team['Укажите название команды'] }}
                    </div>
                    <div class="team-id">ID: {{ team.ID }}</div>
                  </div>
                </div>

                <!-- Правая часть: чекбокс и действия -->
                <div class="team-actions">
                  <el-checkbox
                    :model-value="tournamentStore.isTeamSelected(team.ID)"
                    @change="tournamentStore.toggleTeamSelection(team.ID, $event)"
                    size="large"
                    class="team-checkbox"
                  />

                  <el-button
                    type="primary"
                    :icon="View"
                    size="small"
                    circle
                    @click="goToTeamPage(team.ID)"
                    class="view-button"
                  />
                </div>
              </div>

              <!-- Дополнительные действия -->
              <template #footer v-if="tournamentStore.isTeamSelected(team.ID)">
                <div class="team-footer">
                  <el-tag type="success" size="small" effect="plain">
                    <el-icon><Check /></el-icon>
                    Выбрана
                  </el-tag>

                  <el-button
                    type="danger"
                    :icon="Delete"
                    size="small"
                    @click="tournamentStore.toggleTeamSelection(team.ID, false)"
                    text
                  >
                    Убрать
                  </el-button>
                </div>
              </template>
            </el-card>
          </el-space>
        </el-scrollbar>

        <!-- Статистика -->
        <div class="sidebar-stats">
          <el-divider />
          <el-space :size="24" wrap class="stats-container">
            <div class="stat-item">
              <div class="stat-value">{{ tournamentStore.ChoicedTeams.length }}</div>
              <div class="stat-label">Выбрано команд</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ tournamentStore.TeamsCS2.length }}</div>
              <div class="stat-label">Всего команд</div>
            </div>
          </el-space>
        </div>
      </div>
    </el-card>
  </el-aside>
</template>

<script setup>
import { useTournamentStore } from '@/stores/tournament'
import { useRouter } from 'vue-router'
import { Select, CirclePlus, View, Delete, Check } from '@element-plus/icons-vue'

const tournamentStore = useTournamentStore()
const router = useRouter()

const goToTeamPage = (teamId) => {
  router.push(`/teams/${teamId}`)
}

const getFirstLetter = (teamName) => {
  return teamName ? teamName.charAt(0).toUpperCase() : '?'
}
</script>

<style scoped lang="scss">
.sidebar-container {
  position: fixed;
  height: 100vh;
  background-color: #f5f7fa;
  border-right: 1px solid #e4e7ed;

  .sidebar-card {
    height: 100%;
    border: none;
    border-radius: 0;


    :deep(.el-card__header) {
      padding: 20px;
      border-bottom: 1px solid #e4e7ed;
      background-color: #fafafa;
    }

    :deep(.el-card__body) {
      padding: 0;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      height: calc(100% - 61px);
    }
  }
}

.card-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 20px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  gap: 10px;

  .sidebar-title {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: #303133;
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

.sidebar-actions {
  margin-bottom: 20px;
  flex-shrink: 0;

  .full-width-button {
    width: 100%;
  }
}


.teams-scrollbar {
  flex: 1;
  overflow: hidden;
  min-height: 0;
  padding-right: 15px;
  :deep(.el-scrollbar) {
    height: 100%;

    .el-scrollbar__wrap {
      overflow-x: hidden !important;
      overflow-y: auto !important;
      max-height: 100%;
    }

    .el-scrollbar__view {
      padding-right: 4px;
      box-sizing: border-box;
    }
  }
}

.teams-list {
  width: 100%;
}

.team-card {
  margin-bottom: 8px;
  transition: all 0.3s ease;
  border: 2px solid transparent;

  &.team-selected {
    border-color: var(--el-color-primary);
    background-color: rgba(64, 158, 255, 0.05);
  }

  :deep(.el-card__body) {
    padding: 16px;
  }

  :deep(.el-card__footer) {
    padding: 12px 16px;
    border-top: 1px solid #e4e7ed;
  }
}

.team-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 16px;
}

.team-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  cursor: pointer;

  &:hover {
    .team-name {
      color: var(--el-color-primary);
    }
  }
}

.team-avatar {
  flex-shrink: 0;

  .avatar-fallback {
    font-weight: 600;
    font-size: 20px;
    color: white;
  }
}

.team-details {
  flex: 1;
  min-width: 0;

  .team-name {
    font-weight: 600;
    font-size: 16px;
    color: #303133;
    margin-bottom: 4px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    transition: color 0.2s;
  }

  .team-id {
    font-size: 12px;
    color: #909399;
  }
}

.team-actions {
  display: flex;
  align-items: center;
  gap: 12px;

  .team-checkbox {
    :deep(.el-checkbox__input) {
      font-size: 18px;
    }
  }

  .view-button {
    flex-shrink: 0;
  }
}

.team-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;

  :deep(.el-tag__content){
     display: flex;
    align-items: center;
    gap: 4px;
  }
}

.sidebar-stats {
  margin-top: 20px;
  flex-shrink: 0;

  .stats-container {
    display: flex;
    justify-content: space-around;
    width: 100%;
  }

  .stat-item {
    text-align: center;

    .stat-value {
      font-size: 24px;
      font-weight: 700;
      color: var(--el-color-primary);
      margin-bottom: 4px;
    }

    .stat-label {
      font-size: 12px;
      color: #909399;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
  }
}

@media (max-width: 768px) {
  .sidebar-container {
    position: static;
    width: 100% !important;
    height: auto;

    .sidebar-card {
      :deep(.el-card__body) {
        height: auto !important;
      }
    }

    .teams-scrollbar {
      height: 400px;
    }
  }
}

:deep(.el-checkbox) {
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.1);
  }
}

.team-card {
  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--el-box-shadow-light);
  }
}
</style>
