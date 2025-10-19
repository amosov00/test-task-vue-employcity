<script setup lang="ts">
import { ref, watch } from "vue";
import type { User } from "@/types/User";

const props = defineProps<{ modelValue: User | null }>();

const emit = defineEmits<{
  (e: "update:modelValue", value: User | null): void;
  (e: "submit", value: User): void;
}>();

const local = ref<User | null>(
  props.modelValue ? { ...props.modelValue } : null
);

watch(
  () => props.modelValue,
  (v) => (local.value = v ? { ...v } : null)
);

const onSubmit = () => {
  if (!local.value) return;
  emit("submit", { ...local.value });
};

const fmt = (ts: number) =>
  new Date(ts * 1000).toISOString().slice(0, 19).replace("T", " ");

</script>
<template>
  <div
    v-if="local"
    class="card"
    style="padding: 16px; margin: 8px 0; border-style: dashed"
  >
    <div class="row" style="gap: 10px">
      <input v-model="local.firstName" placeholder="First name" />
      <input v-model="local.lastName" placeholder="Last name" />
      <input v-model="local.email" placeholder="E-mail" />
      <input
        v-model.number="local.lastVisitedAt"
        placeholder="lastVisitedAt (unix sec)"
        type="number"
      />
    </div>
    <div class="row" style="margin-top: 10px; justify-content: flex-end">
      <button class="secondary" @click="emit('update:modelValue', null)">
        Cancel
      </button>
      <button @click="onSubmit">Save</button>
    </div>
    <p class="muted" style="margin: 8px 0 0; font-size: 12px">
      Last visited preview:
      <span class="badge">{{ fmt(local.lastVisitedAt || 0) }}</span>
    </p>
  </div>
</template>
