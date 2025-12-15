<template>
  <div class="bracket-controls">
    <label>Формат матча:</label>
    <select @change="setFormat">
      <option
        v-for="format in TournamentStore.availableFormats"
        :key="format.value"
        :value="format.value"
      >
        {{ format.label }}
      </option>
    </select>

    <label>Тип сетки:</label>
    <select @change="setType">
      <option
        v-for="type in TournamentStore.availableBracketTypes"
        :key="type.value"
        :value="type.value"
      >
        {{ type.label }}
      </option>
    </select>

    <button
      @click="TournamentStore.generateBracket"
      :disabled="TournamentStore.isLoading"
      class="main-button"
    >
      {{ TournamentStore.isLoading ? 'Генерация...' : 'Сгенерировать сетку' }}
    </button>
  </div>
</template>

<script setup>
import { useTournamentStore } from '@/stores/tournament'

const TournamentStore = useTournamentStore()
const setFormat = (e) => {
  TournamentStore.setFormat(e.target.value)
}

const setType = (e) => {
  TournamentStore.setBracketType(e.target.value)
}
</script>

<style lang="scss" scoped>
.bracket-controls {
  display: flex;
  gap: 15px;
  align-items: center;
  margin-bottom: 20px;
  flex-wrap: wrap;
}

.bracket-controls label {
  font-weight: bold;
}

.bracket-controls select {
  padding: 5px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.bracket-controls button {
  padding: 8px 16px;
  background: #fff;
  color: black;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  &:hover {
    background: #ddd;
  }
}

.bracket-controls button:disabled {
  background: #fff;
  cursor: not-allowed;
}
</style>
