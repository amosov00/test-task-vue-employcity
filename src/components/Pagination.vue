<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{
  page: number;
  pageSize: number;
  total: number;
  pageSizes?: number[];
}>();

const emit = defineEmits<{
  (e: "update:page", value: number): void;
  (e: "update:pageSize", value: number): void;
}>();

const totalPages = computed(() =>
  Math.max(1, Math.ceil(props.total / props.pageSize))
);

const canPrev = computed(() => props.page > 1);

const canNext = computed(() => props.page < totalPages.value);

const go = (p: number) => {
  const next = Math.min(Math.max(1, p), totalPages.value);
  emit("update:page", next);
};

</script>
<template>
  <div class="footer">
    <div>
      <button class="secondary" :disabled="!canPrev" @click="go(1)">
        « First
      </button>
      <button class="secondary" :disabled="!canPrev" @click="go(page - 1)">
        ‹ Prev
      </button>
      <span class="badge">Page {{ page }} / {{ totalPages }}</span>
      <button class="secondary" :disabled="!canNext" @click="go(page + 1)">
        Next ›
      </button>
      <button class="secondary" :disabled="!canNext" @click="go(totalPages)">
        Last »
      </button>
    </div>
    <div>
      <label class="muted" style="margin-right: 8px">Per page</label>
      <select
        :value="pageSize"
        @change="
          emit(
            'update:pageSize',
            Number(($event.target as HTMLSelectElement).value)
          )
        "
      >
        <option
          v-for="s in props.pageSizes ?? [5, 10, 20, 50, 100]"
          :key="s"
          :value="s"
        >
          {{ s }}
        </option>
      </select>
    </div>
  </div>
</template>
