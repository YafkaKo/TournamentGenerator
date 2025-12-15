<template>
  <div class="tournament-view">
    <h1>Генератор турнирной сетки</h1>

    <div class="teams-section">
      <h2 class="teams-title">Выбранные команды({{ TournamentStore.teamCount }})</h2>
      <ul class="teams-list">
        <li
          v-for="choicedteam in TournamentStore.ChoicedTeams"
          class="teams-list-team"
          v-bind:key="choicedteam.ID"
        >
          <div v-if="choicedteam['Прикрепите логотип команды']" class="team-avatar main-avatar">
            <img :src="choicedteam['Прикрепите логотип команды']" alt="" />
          </div>
          <div v-else class="team-avatar main-avatar">
            {{ choicedteam['Укажите название команды'][0] }}
          </div>
          <div class="team-name">{{ choicedteam['Укажите название команды'] }}</div>
        </li>
      </ul>
    </div>

    <TournamentBracket />
    <FileManager />
  </div>
</template>

<script setup>
import TournamentBracket from '@/components/TournamentBracket.vue'
import { useTournamentStore } from '@/stores/tournament'
import FileManager from './FileManager.vue';

const TournamentStore = useTournamentStore()
</script>

<style scoped lang="scss">
.tournament-view {
  padding: 15px;
  text-align: center;
  max-width: 800px;
  h1 {
    font-weight: bold;
  }
}
.teams-section {
  .teams-title {
    font-weight: bold;
    margin-bottom: 20px;
  }
  .teams-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 5px;
  }
  .teams-list-team {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 5px;
    font-weight: bold;
  }
}
</style>
