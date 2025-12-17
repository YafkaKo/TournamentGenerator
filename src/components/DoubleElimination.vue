<template>
  <div class="double-elimination">
    <h3 class="double-elimination-title">Верхняя сетка</h3>
    <div class="winners-bracket">
      <div v-for="round in winnersRounds" :key="'w' + round.number" class="bracket-round">
        <h3 v-if="winnersRounds.length - 1 > round.number">Раунд {{ round.number }}</h3>
        <h3 v-if="winnersRounds.length - 1 === round.number">Полуфинал</h3>
        <h3 v-if="winnersRounds.length === round.number">Финал</h3>
        <div class="matches">
          <TournamentMatch
            v-for="match in round.matches"
            :key="match.id"
            :match="match"
            :format="TournamentStore.selectedFormat"
          />
        </div>
      </div>
    </div>
    <h3 class="double-elimination-title">Нижняя сетка</h3>
    <div class="losers-bracket">
      <div v-for="round in losersRounds" :key="'l' + round.number" class="bracket-round">
        <h3 v-if="losersRounds.length - 1 > round.number">Раунд {{ round.number }}</h3>
        <h3 v-if="losersRounds.length - 1 === round.number">Полуфинал</h3>
        <h3 v-if="losersRounds.length === round.number">Финал</h3>
        <div class="matches">
          <TournamentMatch
            v-for="match in round.matches"
            :key="match.id"
            :match="match"
            :format="TournamentStore.selectedFormat"
          />
        </div>
      </div>
    </div>
    <h3 class="double-elimination-title">Гранд-финал</h3>
    <div v-if="TournamentStore.bracket.grandFinal" class="grand-final">
      <TournamentMatch
        :match="TournamentStore.bracket.grandFinal"
        :format="TournamentStore.selectedFormat"
      />
    </div>
  </div>
</template>

<script setup>
import TournamentMatch from './TournamentMatch.vue'
import { computed, ref } from 'vue'
import { useTournamentStore } from '@/stores/tournament'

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
</script>

<style lang="scss" scoped>
.double-elimination {
  display: flex;
  flex-direction: column;
  gap: 20px;
  &-title {
    font-size: 32px;
    font-weight: bold;
  }
  .winners-bracket,
  .losers-bracket {
    display: flex;
    gap: 20px;
  }
}

.grand-final {
  grid-column: 1 / -1;
  text-align: center;
  margin-top: 20px;
  margin-bottom: 20px;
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
</style>
