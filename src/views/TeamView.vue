<template>
  <div class="team-container">
    <div v-if="!team['Прикрепите логотип команды']" class="main-avatar team-avatar">{{ team['Укажите название команды'][0] }}</div>
    <h2 class="team-name">{{ team['Укажите название команды'] }}</h2>
    <h3 class="team-title">Капитан: {{ team['ФИО и контакты для связи (ссылка ВК) с капитаном'] }}</h3>
    <h3 class="team-title">Средний рейтинг: {{ team['Введите средний рейтинг команды'] }}</h3>
     <div class="team-main team-participants">
      <h3 class="team-participants-title">Основные участники</h3>
    <TeamInfoComponent  v-for="i in 5" v-bind:key="i" :fio="team[`ФИО, Факультет, Шифр группы [${i}]`]" :steam="team[`Аккаунт Steam [${i}]`]" :faceit="team[`Аккаунт FaceIt [${i}]`]" :nickname="team[`Никнейм [${i}]`]" :telegram="team[`Телеграмм-аккаунты [${i}]`]" />
     </div>
     <div class="team-reserve team-participants" v-if="team[`ФИО, Факультет, Шифр группы [6]`]">
      <h3 class="team-participants-title">Запасные участники</h3>
    <TeamInfoComponent  v-for="i in 2"   v-bind:key="i" :fio="team[`ФИО, Факультет, Шифр группы [${i+5}]`]" :steam="team[`Аккаунт Steam [${i+5}]`]" :faceit="team[`Аккаунт FaceIt [${i+5}]`]" :nickname="team[`Никнейм [${i+5}]`]" :telegram="team[`Телеграмм-аккаунты [${i+5}]`]" />
     </div>
  </div>
</template>

<script setup>
import TeamInfoComponent from '@/components/TeamInfoComponent.vue'
import { useTournamentStore } from '@/stores/tournament'
import { ref } from 'vue'
const Tournament = useTournamentStore()
const props = defineProps({ id: String })
const team = ref(Tournament.findTeamById(props.id))
</script>

<style lang="scss" scoped>
.team-container {
  background-color: #fff;
  margin: 0 auto;
  display: flex;
  margin-top: 40px;
  padding: 20px;
  border-radius: 20px;
  flex-direction: column;
  align-items: center;
  width: 100%;
  gap: 15px;
  .team-title{
    font-weight: bold;
  }
  .team-avatar{
    width: 100px;
    height: 100px;
    font-size: 40px;
  }
  .team-name{
    font-size: 32px;
    font-weight: bold;
  }
}

.team-participants{
  text-align: center;
  display: grid;
  grid-template-columns: 1fr 1fr ;
  grid-template-rows: 30px 1fr;
  gap: 20px;
  width: 100%;
  &-title{
    font-weight: bold;
    margin-bottom: 20px;
    width: 100%;
    grid-column: span 2;
  }
}
</style>
