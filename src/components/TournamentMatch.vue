<template>
  <div :class="props.match.completed ? 'tournament-match completed' : 'tournament-match'">
    <div :class="props.match.winner === 'team1' ? 'team winner' : 'team'">
      <div v-if="props.match && props.match.team1 && props.match.team1['Прикрепите логотип команды']" class="block-item-team-avatar main-avatar">
        <img :src="props.match.team1['Прикрепите логотип команды']" alt="">
      </div>
      <div v-else class="block-item-team-avatar main-avatar">
        {{ getTeamAvatar(props.match.team1) }}
      </div>
      <span class="team-name">{{ getTeamName(props.match.team1) }}</span>
      <span class="score">{{ props.match.score1 }}</span>
    </div>
    <div :class="props.match.winner === 'team2' ? 'team winner' : 'team'">
      <div v-if="props.match && props.match.team2 && props.match.team2['Прикрепите логотип команды']" class="block-item-team-avatar main-avatar">
        <img :src="props.match.team2['Прикрепите логотип команды']" alt="">
      </div>
      <div v-else class="block-item-team-avatar main-avatar">
        {{ getTeamAvatar(props.match.team2) }}
      </div>
      <span class="team-name">{{ getTeamName(props.match.team2) }}</span>
      <span class="score">{{ props.match.score2 }}</span>
    </div>
    <button class="edit-button" v-on:click="setIsModal(true)"><img :src="editImg" alt="" /></button>
    <div :class="!isModal ? 'modal-edit-container' : 'modal-edit-container active'">
      <form action="" class="edit-form">
        <div class="title-option">Участник</div>
        <div class="title-option">Счет</div>
        <div class="title-option">Т/п</div>
        <select class="input-team" id="input-team" :onchange="SaveEditTeam1">
          <option
            :selected="team.ID === match.team1?.ID"
            v-bind:key="team.ID"
            v-for="team in TournamentStore.ChoicedTeams"
            :value="team.ID"
          >
            {{ team['Укажите название команды'] }}
          </option>
        </select>
        <input
          type="number"
          min="0"
          :max="format === 'BO1' ? 1 : 2"
          v-model.number="editedMatch.score1"
          class="form-input-text"
        />
        <input
          type="checkbox"
          v-model="editedMatch.team1technicalWin"
          class="form-input-checkbox"
          name=""
          id=""
        />
        <select class="input-team" id="input-team" :onchange="SaveEditTeam2">
          <option
            :selected="team.ID === match.team2?.ID"
            v-bind:key="team.ID"
            v-for="team in TournamentStore.ChoicedTeams"
            :value="team.ID"
          >
            {{ team['Укажите название команды'] }}
          </option>
        </select>
        <input
          type="number"
          v-model.number="editedMatch.score2"
          min="0"
          :max="format === 'BO1' ? 1 : 2"
          class="form-input-text"
          name=""
          id=""
        />
        <input
          type="checkbox"
          v-model="editedMatch.team2technicalWin"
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
  </div>
</template>

<script setup>
import editImg from '@/assets/images/free-icon-edit-button-84380.png'
import { useTournamentStore } from '@/stores/tournament'
import { reactive, ref, watch } from 'vue'

const TournamentStore = useTournamentStore()
const props = defineProps({
  match: {
    type: Object,
    required: true,
  },
  format: {
    type: String,
    default: 'BO1',
  },
})

const isModal = ref(false)
const editedMatch = reactive({
  id: '',
  score1: 0,
  score2: 0,
  team1: {
    ['Укажите название команды']: '',
    technicalWin: false,
  },
  team1technicalWin: false,
  team2technicalWin: false,
  team2: {
    ['Укажите название команды']: '',
    technicalWin: false,
  },
  status: 'scheduled',
  winner: '',
})

const getTeamName = (team) => {
  if (!team || typeof team !== 'object') return 'TBD'
  return team['Укажите название команды'] || 'TBD'
}

const getTeamAvatar = (team) => {
  if (!team || typeof team !== 'object') return '?'
  const teamName = team['Укажите название команды']
  if (!teamName || typeof teamName !== 'string') return '?'
  return teamName.charAt(0) || '?'
}

const setIsModal = (value) => {
  if (value === true) {
    Object.assign(editedMatch, {
      id: props.match.id || '',
      score1: props.match.score1 || 0,
      score2: props.match.score2 || 0,
      team1: {
        ...props.match.team1,
        technicalWin: props.match.team1?.technicalWin || false,
      },
      team2: {
        ...props.match.team2,
        technicalWin: props.match.team2?.technicalWin || false,
      },
      team1technicalWin: props.match.team1TechnicalWin || false,
      team2technicalWin: props.match.team2TechnicalWin || false,
      status: props.match.status || 'scheduled',
      winner: props.match.winner || '',
    })
    isModal.value = true
  } else {
    isModal.value = false
  }
}

const saveMatch = () => {
  if (editedMatch.team1technicalWin && editedMatch.team2technicalWin) {
    alert('Не может быть двух технических побед одновременно!')
    return
  }

  if (!editedMatch.winner) {
    if (editedMatch.team1technicalWin) {
      editedMatch.winner = 'team1'
      editedMatch.status = 'completed'
    } else if (editedMatch.team2technicalWin) {
      editedMatch.winner = 'team2'
      editedMatch.status = 'completed'
    } else if (editedMatch.score1 > 0 || editedMatch.score2 > 0) {
      if (props.format === 'BO1') {
        if (editedMatch.score1 > editedMatch.score2) {
          editedMatch.winner = 'team1'
          editedMatch.status = 'completed'
        } else if (editedMatch.score2 > editedMatch.score1) {
          editedMatch.winner = 'team2'
          editedMatch.status = 'completed'
        } else {
          alert('При завершенном матче должен быть определен победитель!')
          return
        }
      } else {
        if (editedMatch.score1 > editedMatch.score2 && editedMatch.score1 === 2) {
          editedMatch.winner = 'team1'
          editedMatch.status = 'completed'
        } else if (editedMatch.score2 > editedMatch.score1 && editedMatch.score2 === 2) {
          editedMatch.winner = 'team2'
          editedMatch.status = 'completed'
        } else {
          alert('При завершенном матче должен быть определен победитель!')
          return
        }
      }
    }
  }
  handleMatchUpdate(editedMatch)
  setIsModal(false)
}

const SaveEditTeam1 = (e) => {
  const team = TournamentStore.findTeamById(e.target.value)
  if (team) {
    editedMatch.team1 = team
  }
}

const SaveEditTeam2 = (e) => {
  const team = TournamentStore.findTeamById(e.target.value)
  if (team) {
    editedMatch.team2 = team
  }
}

const handleMatchUpdate = (updatedMatch) => {
  TournamentStore.updateMatch(props.match.id, updatedMatch)
}

watch(
  [() => editedMatch.team1technicalWin, () => editedMatch.team2technicalWin],
  ([techWin1, techWin2]) => {
    if (techWin1) {
      editedMatch.team2technicalWin = false
      editedMatch.score1 = 1
      editedMatch.score2 = 0
      editedMatch.winner = 'team1'
      editedMatch.status = 'completed'
    } else if (techWin2) {
      editedMatch.team1technicalWin = false
      editedMatch.score1 = 0
      editedMatch.score2 = 1
      editedMatch.winner = 'team2'
      editedMatch.status = 'completed'
    }
  },
)

watch([() => editedMatch.score1, () => editedMatch.score2], ([score1, score2]) => {
  if (
    editedMatch.status === 'completed' &&
    !editedMatch.team1technicalWin &&
    !editedMatch.team2technicalWin
  ) {
    if (score1 > score2) {
      editedMatch.winner = 'team1'
    } else if (score2 > score1) {
      editedMatch.winner = 'team2'
    } else {
      editedMatch.winner = ''
    }
  }
})
</script>

<style scoped lang="scss">
.block-item-team-avatar {
  width: 24px;
  height: 24px;
  font-size: 18px;
}

.tournament-match {
  width: 100%;
  max-width: 300px;
  height: 70px;
  padding: 5px 10px;
  background-color: #fff;
  border-radius: 15px;
  display: flex;
  justify-content: space-between;
  flex-direction: column;
  font-weight: bold;
  position: relative;
  &::before {
    content: '';
    width: 100%;
    height: 3px;
    background-color: orange;
    position: absolute;
    top: calc(50% - 3px);
    left: 0;
  }
  &.completed {
    background: #f0f8f0;
    border-color: #4caf50;
  }
  .team {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 5px;
  }
  .team-name {
    flex-grow: 1;
    text-align: start;
  }
  &:hover {
    .edit-button {
      display: block;
    }
  }
  .edit-button {
    position: absolute;
    right: -11px;
    top: 0;
    width: 22px;
    height: 22px;
    display: none;
    img {
      background-size: cover;
      width: 100%;
      height: 100%;
    }
  }
}

.modal-edit-container {
  position: absolute;
  z-index: 1000;
  top: -45%;
  left: 0;
  padding: 10px;
  background-color: #ddd;
  border-radius: 15px;
  width: 270px;
  display: none;
  &.active {
    display: block;
  }
  .edit-buttons {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    .main-button {
      padding: 8px;
      font-size: 16px;
    }
  }
}
.edit-form {
  display: grid;
  grid-template-columns: 150px 55px 35px;
  gap: 5px;
  text-align: start;
  margin-bottom: 20px;
  align-items: center;

  .form-input-text,
  .input-team {
    border-radius: 6px;
    padding: 4px 10px;
  }
  .form-input-checkbox {
    width: 25px;
    height: 25px;
    margin: 0 auto;
  }
}
.team.winner {
  font-weight: bold;
  color: #4caf50;
}

.score {
  font-weight: bold;
  min-width: 20px;
}

.match-controls {
  display: flex;
  gap: 10px;
  margin-top: 10px;
  justify-content: center;
}

.match-controls button {
  padding: 5px 10px;
  border: 1px solid #ddd;
  background: #f5f5f5;
  border-radius: 4px;
  cursor: pointer;
}

.match-controls button:hover {
  background: #e0e0e0;
}
</style>
