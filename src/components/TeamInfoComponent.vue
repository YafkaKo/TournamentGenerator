<template>
  <div class="team-info">
      <p class="team-info-text"><span>ФИО: </span> {{ fio }}</p>
      <p class="team-info-text"><span>Nickname: </span>{{ nickname }}</p>
      <a class="team-info-text" :href="steam"><span>Steam: </span>{{ steam }}</a>
      <a class="team-info-text" :href="faceit"><span>Faceit: </span>{{ faceit }}</a>
      <a class="team-info-text" :href="telegram"><span>Telegram: </span>{{ telegram }}</a>
    </div>
</template>

<script setup>
  const props = defineProps({fio:String,steam:String,faceit:String,nickname:String,telegram:String})
</script>

<style lang="scss" scoped>
  .team-info{
    display: flex;
    flex-direction: column;
    gap: 5px;
    border: 2px solid orange;
    border-radius: 15px;
    padding: 10px;
    &-text{
      display: flex;
      justify-content: space-between;
      span{
        font-weight: bold;
        text-decoration: none;
      }
    }
    &:nth-child(6){
      grid-column: span 2;
      justify-content: center;
      margin: 0 auto;
      min-width: 470px;
    }
  }
</style>