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
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}
</style>
