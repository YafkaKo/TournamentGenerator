<template>
  <div :class="!isModal ? 'modal-edit-container' : 'modal-edit-container active'">
    <form action="" class="edit-form">
      <div class="title-option">Участник</div>
      <div class="title-option">Счет</div>
      <div class="title-option">Т/п</div>
      <input
        type="text"
        class="form-input-text"
        v-model="editedMatch.team1.name"
        :placeholder="match.team1?.name || 'Команда 1'"
      />
      <input
        type="number"
        min="0"
        v-model.number="editedMatch.team1.score"
        class="form-input-text"
      />
      <input
        type="checkbox"
        v-model="editedMatch.team1.technicalWin"
        class="form-input-checkbox"
        name=""
        id=""
      />
      <input
        type="text"
        v-model="editedMatch.team2.name"
        :placeholder="match.team2?.name || 'Команда 2'"
        class="form-input-text"
      />
      <input
        type="number"
        v-model.number="editedMatch.team2.score"
        min="0"
        class="form-input-text"
        name=""
        id=""
      />
      <input
        type="checkbox"
        v-model="editedMatch.team2.technicalWin"
        class="form-input-checkbox"
        name=""
        id=""
      />
    </form>
    <div class="edit-buttons">
      <button class="edit-buttons-cancel main-button" v-on:click="setIsModal(false)">
        Отменить
      </button>
      <button class="edit-buttons-save main-button" @click="saveMatch">Сохранить</button>
    </div>
  </div>
</template>

<script></script>