
<template>
  <div :class="route.path==='/' ? 'main-container': 'main-container flex'">
      <router-view></router-view>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router';

  const route = useRoute()

</script>


<style lang="scss" scoped>
  .main-container{
    width: 100%;
    height: 100%;
    min-height: 100vh;
    display: grid;
    grid-template-columns: 400px 1fr;
    max-width: 1240px;
    margin: 0 auto;
    &.flex{
      display: flex;
    }
  }
</style>
