<template>
  <aside class="sidebar-container">
    <h2 class="sidebar-title">Выберите команды из заявок</h2>
    <button class="sidebar-button main-button" v-on:click="tournamentStore.addAllTeams()">
      Добавить все команды
    </button>
    <ul class="sidebar-list">
      <li class="sidebar-list-team" v-for="team in tournamentStore.TeamsCS2" v-bind:key="team.ID">
        <a class="team-top" :href="`/teams/${team['ID']}`">
          <div v-if="team['Прикрепите логотип команды']" class="team-avatar main-avatar">
            <img :src="team['Прикрепите логотип команды']" alt="" />
          </div>
          <div v-else class="team-avatar main-avatar">
            {{ team['Укажите название команды'][0] }}
          </div>
          <div class="team-name">{{ team['Укажите название команды'] }}</div>
          <input
            type="checkbox"
            name="checkbox"
            id="checkbox"
            class="team-checkbox"
            :checked="tournamentStore.isTeamSelected(team.ID)"
            @change="tournamentStore.toggleTeamSelection(team.ID, $event.target.checked)"
          />
        </a>
      </li>
    </ul>
  </aside>
</template>

<script setup>
import { useTournamentStore } from '@/stores/tournament'
const tournamentStore = useTournamentStore()
</script>

<style scoped lang="scss">
.sidebar-container {
  background-color: #fff;
  padding: 20px;
  height: 100vh;
  position: fixed;
  overflow-y: auto;
  width: 400px;
  .sidebar-title {
    font-weight: bold;
    margin-bottom: 30px;
  }
  .sidebar-button {
    width: 100%;
    margin-bottom: 15px;
  }
}

.sidebar-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  .team-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
    .team-avatar {
      width: 50px;
      height: 50px;
      background-color: black;
      font-weight: bold;
      color: #fff;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
    }
    .team-name {
      font-weight: bold;
      font-size: 24px;
    }
    .team-checkbox {
      width: 20px;
      height: 20px;
    }
  }
  .team-button {
    width: 100%;
  }
}
</style>
