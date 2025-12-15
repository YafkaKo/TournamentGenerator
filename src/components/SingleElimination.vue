<template>
  <div class="single-elimination">
        <div v-for="round in rounds" :key="round.number" class="bracket-round">
          <h3 v-if="rounds.length - 1 > round.number">
            Раунд {{ round.number }}
          </h3>
          <h3 v-if="rounds.length - 1 === round.number">Полуфинал</h3>
          <h3 v-if="rounds.length === round.number">Финал</h3>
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
</template>

<script setup>
import TournamentMatch from './TournamentMatch.vue';
import { computed } from 'vue';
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
.matches {
  display: flex;
  flex-direction: column;
  gap: 10px;
  height: 100%;
  justify-content: space-around;
}
.single-elimination {
  display: flex;
  gap: 40px;
  overflow-x: initial;
}
</style>