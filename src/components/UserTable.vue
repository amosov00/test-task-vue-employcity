<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { useUsersStore } from "@/stores/users";
import type { User } from "@/types/User";
import Pagination from "./Pagination.vue";
import UserForm from "./UserForm.vue";
import {
  toggleSort,
  compare,
  type SortKey,
  type SortState,
} from "@/utils/sort";

const store = useUsersStore();
onMounted(() => {
  store.init();
});

const q = ref("");
const domain = ref("");
const visitedMin = ref<number | null>(null);
const visitedMax = ref<number | null>(null);
const sort = ref<SortState>({ key: "id", dir: null });

const page = ref(1);
const pageSize = ref(10);

const header = (key: SortKey, label: string) =>
  `${label}${
    sort.value.key === key && sort.value.dir
      ? sort.value.dir === "asc"
        ? " ▲"
        : " ▼"
      : ""
  }`;

const filtered = computed(() => {
  const term = q.value.trim().toLowerCase();
  const d = domain.value.trim().toLowerCase();
  return store.users.filter((u) => {
    if (
      term &&
      !(
        String(u.id).includes(term) ||
        u.firstName.toLowerCase().includes(term) ||
        u.lastName.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term)
      )
    )
      return false;
    if (d && !u.email.toLowerCase().endsWith(`@${d}`)) return false;
    if (visitedMin.value != null && u.lastVisitedAt < visitedMin.value)
      return false;
    if (visitedMax.value != null && u.lastVisitedAt > visitedMax.value)
      return false;
    return true;
  });
});

const sorted = computed(() => {
  const arr = [...filtered.value];
  if (sort.value.dir) {
    arr.sort((a, b) =>
      compare(
        a[sort.value.key as keyof User],
        b[sort.value.key as keyof User],
        sort.value.dir
      )
    );
  }
  return arr;
});

const paged = computed(() => {
  const start = (page.value - 1) * pageSize.value;
  return sorted.value.slice(start, start + pageSize.value);
});

watch([q, domain, visitedMin, visitedMax, sort, pageSize], () => {
  page.value = 1;
});

const editing = ref<User | null>(null);
const creating = ref<boolean>(false);

const startCreate = () => {
  creating.value = true;
  editing.value = {
    id: 0,
    firstName: "",
    lastName: "",
    email: "",
    lastVisitedAt: Math.floor(Date.now() / 1000),
  };
};

const startEdit = (user: User) => {
  editing.value = { ...user };
};

const submitEdit = (u: User) => {
  if (creating.value) {
    const { id: _, ...rest } = u;
    store.add(rest);
  } else {
    store.update(u);
  }
  editing.value = null;
  creating.value = false;
};

const removeUser = (id: number) => {
  if (confirm("Delete user #" + id + "?")) store.remove(id);
};

const fmtDate = (ts: number) => new Date(ts * 1000).toLocaleString();

</script>

<template>
  <div v-if="store.error" class="empty">Error: {{ store.error }}</div>

  <div class="row" style="gap: 8px; margin-bottom: 8px">
    <input
      v-model="q"
      placeholder="Поиск (id, имя, email)..."
      style="flex: 1"
    />
    <input
      v-model="domain"
      placeholder="Фильтр по домену (например, example.com)"
    />
    <input
      v-model.number="visitedMin"
      type="number"
      placeholder="min lastVisitedAt"
      style="max-width: 180px"
    />
    <input
      v-model.number="visitedMax"
      type="number"
      placeholder="max lastVisitedAt"
      style="max-width: 180px"
    />
    <div class="spacer"></div>
    <button @click="startCreate">+ Add</button>
    <button class="secondary" @click="store.reloadSeed()">Reload</button>
  </div>

  <UserForm v-if="editing" v-model="editing" @submit="submitEdit" />

  <div style="overflow: auto">
    <table v-if="paged.length">
      <thead>
        <tr>
          <th @click="sort = toggleSort(sort, 'id')">
            {{ header("id", "ID") }}
          </th>
          <th @click="sort = toggleSort(sort, 'firstName')">
            {{ header("firstName", "First") }}
          </th>
          <th @click="sort = toggleSort(sort, 'lastName')">
            {{ header("lastName", "Last") }}
          </th>
          <th @click="sort = toggleSort(sort, 'email')">
            {{ header("email", "Email") }}
          </th>
          <th @click="sort = toggleSort(sort, 'lastVisitedAt')">
            {{ header("lastVisitedAt", "Last visited") }}
          </th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="u in paged" :key="u.id">
          <td>
            <span class="badge">#{{ u.id }}</span>
          </td>
          <td>{{ u.firstName }}</td>
          <td>{{ u.lastName }}</td>
          <td>
            <a class="link" :href="'mailto:' + u.email">{{ u.email }}</a>
          </td>
          <td>
            <span class="muted">{{ fmtDate(u.lastVisitedAt) }}</span>
          </td>
          <td>
            <button class="secondary" @click="startEdit(u)">Edit</button>
            <button class="danger" @click="removeUser(u.id)">Delete</button>
          </td>
        </tr>
      </tbody>
    </table>
    <div v-else class="empty">
      Пусто… Попробуйте сбросить фильтры или загрузить заново.
    </div>
  </div>

  <Pagination
    v-model:page="page"
    v-model:pageSize="pageSize"
    :total="sorted.length"
  />
</template>
