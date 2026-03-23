export type PermissionAction = "CREATE" | "READ" | "UPDATE" | "DELETE" | "MANAGE"

export type PermissionModel = {
  id: string
  module: string
  resource: string
  action: PermissionAction
}

export type RoleModel = {
  id: string
  name: string
  description: string | null
}
