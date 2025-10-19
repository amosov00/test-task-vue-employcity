import { defineStore } from "pinia";
import type { User, UserRaw } from "@/types/User";
import { normalizeUser } from "@/types/User";
const STORAGE_KEY = "users:state:v1";
export const useUsersStore = defineStore("users", {
  state: () => ({
    users: [] as User[],
    loaded: false as boolean,
    error: "" as string | null,
  }),
  getters: { count: (s) => s.users.length },
  actions: {
    async init() {
      if (this.loaded && this.users.length) return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const data = JSON.parse(raw) as User[];
          this.users = data;
          this.loaded = true;
          return;
        } catch (_) {}
      }
      try {
        const res = await fetch("/userList.json");
        if (!res.ok) throw new Error("Failed to fetch userList.json");
        const json = (await res.json()) as UserRaw[];
        this.users = json
          .filter(Boolean)
          .map(normalizeUser)
          .filter((u) => !!u.id && !!u.firstName && !!u.email);
        this.persist();
        this.loaded = true;
      } catch (e: any) {
        this.error = e?.message ?? String(e);
      }
    },
    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.users));
    },
    add(user: Omit<User, "id">) {
      const id =
        (this.users.length ? this.users[this.users.length - 1].id : 0) + 1;
      const nu: User = { id, ...user };
      this.users.push(nu);
      this.persist();
      return nu;
    },
    update(user: User) {
      const idx = this.users.findIndex((u) => u.id === user.id);
      if (idx >= 0) {
        this.users[idx] = { ...user };
        this.persist();
        return true;
      }
      return false;
    },
    remove(id: number) {
      this.users = this.users.filter((u) => u.id != id);
      this.persist();
    },
    async reloadSeed() {
      localStorage.removeItem(STORAGE_KEY);
      this.loaded = false;
      await this.init();
    },
  },
});
