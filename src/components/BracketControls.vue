<template>
  <div class="bracket-controls">
    <div class="control-group">
      <el-text class="control-label" size="large">Формат матча:</el-text>
      <el-select
        v-model="selectedFormat"
        placeholder="Выберите формат"
        @change="setFormat"
        size="large"
        class="control-select"
      >
        <el-option
          v-for="format in TournamentStore.availableFormats"
          :key="format.value"
          :label="format.label"
          :value="format.value"
        />
      </el-select>
    </div>

    <div class="control-group">
      <el-text class="control-label" size="large">Тип сетки:</el-text>
      <el-select
        v-model="selectedType"
        placeholder="Выберите тип"
        @change="setType"
        size="large"
        class="control-select"
      >
        <el-option
          v-for="type in TournamentStore.availableBracketTypes"
          :key="type.value"
          :label="type.label"
          :value="type.value"
        />
      </el-select>
    </div>

    <el-button
      type="primary"
      :icon="MagicStick"
      @click="TournamentStore.generateBracket"
      :loading="TournamentStore.isLoading"
      size="large"
      class="generate-button"
    >
      {{ TournamentStore.isLoading ? 'Генерация...' : 'Сгенерировать сетку' }}
    </el-button>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useTournamentStore } from '@/stores/tournament'
import { MagicStick } from '@element-plus/icons-vue'

const TournamentStore = useTournamentStore()

const selectedFormat = ref('')
const selectedType = ref('')

const setFormat = (value) => {
  TournamentStore.setFormat(value)
}

const setType = (value) => {
  TournamentStore.setBracketType(value)
}
</script>

<style lang="scss" scoped>
.bracket-controls {
  display: flex;
  gap: 24px;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
  border: 1px solid #e4e7ed;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 12px;
}

.control-label {
  font-weight: 600;
  color: #303133;
  white-space: nowrap;
}

.control-select {
  width: 200px;
}

.generate-button {
  min-width: 200px;
}

@media (max-width: 768px) {
  .bracket-controls {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .control-group {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .control-select {
    width: 100%;
  }

  .generate-button {
    margin-left: 0;
    width: 100%;
  }
}
</style>