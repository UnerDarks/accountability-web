export type UserRole = "ADMIN" | "USER"

export type UserModel = {
  id: string
  username: string
  email: string
  phone: string | null
  roles: string[]
}
