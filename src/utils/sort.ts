export type SortKey =
  | "id"
  | "firstName"
  | "lastName"
  | "email"
  | "lastVisitedAt";

export type SortDir = "asc" | "desc" | null;

export interface SortState {
  key: SortKey;
  dir: SortDir;
}

export const toggleSort = (current: SortState, key: SortKey): SortState => {
  if (current.key !== key) return { key, dir: "asc" };
  if (current.dir === "asc") return { key, dir: "desc" };
  if (current.dir === "desc") return { key, dir: null };
  return { key, dir: "asc" };
};

export const compare = (a: any, b: any, dir: SortDir): number => {
  if (dir === null) return 0;
  const mul = dir === "asc" ? 1 : -1;
  if (a == null && b == null) return 0;
  if (a == null) return -1 * mul;
  if (b == null) return 1 * mul;
  if (typeof a === "string" && typeof b === "string")
    return a.localeCompare(b) * mul;
  return (a > b ? 1 : a < b ? -1 : 0) * mul;
};
