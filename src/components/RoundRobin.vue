<template>
  <div class="round-robin">
    <div class="standings-section">
      <h2 class="section-title double-elimination-title">Турнирная таблица</h2>
      <div class="standings-container">
        <table class="standings-table">
          <thead>
            <tr>
              <th class="position-col">#</th>
              <th class="team-col">Команда</th>
              <th class="stats-col">Игр</th>
              <th class="stats-col">Побед</th>
              <th class="stats-col">Поражения</th>
              <th class="stats-col">Ничьи</th>
              <th class="stats-col">Очки</th>
              <th class="stats-col">Очки за победу</th>
              <th class="stats-col">Очки за поражения</th>
              <th class="points-col">Разница очков</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="(standing, index) in TournamentStore.bracket.standings"
              :key="standing.team.ID"
              :class="{
                'first-place': index === 0,
                'top-place': index < 4,
                'relegation-place': index >= TournamentStore.bracket.standings.length - 2,
              }"
            >
              <td class="position-col">{{ index + 1 }}</td>
              <td class="team-col">
                <span class="team-name">{{
                  standing.team['Укажите название команды'] || standing.team.name
                }}</span>
              </td>
              <td class="stats-col">{{ standing.played }}</td>
              <td class="stats-col">{{ standing.wins }}</td>
              <td class="stats-col">{{ standing.draws }}</td>
              <td class="stats-col">{{ standing.losses }}</td>
              <td class="stats-col">{{ standing.scoreFor }}</td>
              <td class="stats-col">{{ standing.scoreAgainst }}</td>
              <td
                class="stats-col"
                :class="{
                  positive: standing.difference > 0,
                  negative: standing.difference < 0,
                }"
              >
                {{ standing.difference > 0 ? '+' : '' }}{{ standing.difference }}
              </td>
              <td class="points-col">
                <strong>{{ standing.points }}</strong>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div class="matches-section">
      <h2 class="section-title double-elimination-title">Расписание матчей</h2>
      <div class="rounds-container">
        <div v-for="round in rounds" :key="round.number" class="bracket-round">
          <h3>Раунд {{ round.number }}</h3>
          <div class="round-matches matches">
            <TournamentMatch
              v-for="match in round.matches"
              :key="match.id"
              :match="match"
              :format="TournamentStore.selectedFormat"
              class="round-robin-match"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import TournamentMatch from './TournamentMatch.vue';
import { computed, ref } from 'vue';
import { useTournamentStore } from '@/stores/tournament';

  const props = defineProps({getRounds:{
    type:Function,
    required: true
  }})
  const TournamentStore = useTournamentStore()

  const rounds = computed(() => {
  if (!TournamentStore.bracket?.matches) {
    return []
  }
  return props.getRounds(TournamentStore.bracket.matches)
})
</script>

<style lang="scss" scoped>
.bracket-round {
  min-width: 200px;
  display: flex;
  flex-direction: column;
}

.bracket-round h3,
.bracket-round h4 {
  margin-bottom: 10px;
  text-align: center;
  font-weight: bold;
}

.matches {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  justify-content: space-around;
}

.round-robin {
  .rounds-container {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    justify-content: space-evenly;
    margin-bottom: 20px;
  }
  .bracket-round {
    display: flex;
    flex-direction: column;
    max-width: 300px;
  }
  .standings-table {
    background-color: #fff;
    overflow-x: auto;
    border-radius: 20px;
    margin: 20px 0;
    width: 100%;
    border-spacing: 0;
    th {
      font-size: 16px;
    }
    th:first-child,
    .position-col {
      border-right: 2px solid orange;
    }
    th,
    td {
      border: 2px solid orange;
      padding: 5px;
    }
  }
}
</style>
