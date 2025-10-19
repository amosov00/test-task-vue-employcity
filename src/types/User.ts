export interface UserRaw {
  id: number
  firstName: string
  lastName?: string
  secondName?: string
  email: string
  lastVisitedAt: number
}

export interface User {
  id: number
  firstName: string
  lastName: string
  email: string
  lastVisitedAt: number
}

export const normalizeUser = (u: UserRaw): User => ({
  id: u.id,
  firstName: u.firstName,
  lastName: (u.lastName ?? u.secondName ?? '').trim(),
  email: u.email,
  lastVisitedAt: u.lastVisitedAt
})