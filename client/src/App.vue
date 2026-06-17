<template>
  <div id="app">
    <EventList />
  </div>
</template>

<script setup>
import EventList from './views/EventList.vue'
</script>

<style scoped>
#app {
  min-height: 100vh;
  padding: 32px 40px;
  max-width: 1280px;
  margin: 0 auto;
}
</style>
