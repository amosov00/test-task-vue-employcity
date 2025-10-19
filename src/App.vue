<script setup lang="ts">
import UserTable from '@/components/UserTable.vue'
</script>
<template>
  <div class="container">
    <div class="card">
      <h1 style="margin:0 0 8px">Users Admin</h1>
      <p class="muted" style="margin-top:0">Vue 3 + TypeScript + Pinia</p>
      <UserTable />
    </div>
  </div>
</template>
<style scoped>
h1 { letter-spacing: .3px }
</style>