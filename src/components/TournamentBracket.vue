<template>
  <div class="tournament-bracket">
    <BracketControls />

    <div v-if="TournamentStore.bracket" class="TournamentStore.bracket-container">
      <SingleElimination v-if="TournamentStore.bracket.type === 'single-elimination'" :getRounds="getRounds"/>
      <DoubleElimination v-else-if="TournamentStore.bracket.type === 'double-elimination'" :getRounds="getRounds" />
      <RoundRobin v-else-if="TournamentStore.bracket.type === 'round-robin'"  :getRounds="getRounds"/>
    </div>
    <div v-else-if="TournamentStore.isValidTeamCount" class="no-bracket">
      <p>Нажмите "Сгенерировать сетку" для создания турнирной сетки</p>
    </div>
  </div>
</template>

<script setup>
import { useTournamentStore } from '@/stores/tournament'
import BracketControls from './BracketControls.vue'
import SingleElimination from './SingleElimination.vue'
import DoubleElimination from './DoubleElimination.vue'
import RoundRobin from './RoundRobin.vue'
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
</script>

<style scoped lang="scss">
.tournament-bracket {
  display: flex;
  flex-direction: column;
}


.bracket-container {
  display: flex;
  gap: 20px;
  overflow: auto;
}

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

.no-bracket {
  text-align: center;
  padding: 40px;
  color: #6c757d;
}


</style>
