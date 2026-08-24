import type { AuthUser } from '@/types'

export const Permission = {
  TICKET_CREATE: 'ticket:create',
  TICKET_READ: 'ticket:read',
  TICKET_UPDATE: 'ticket:update',
  TICKET_DELETE: 'ticket:delete',
  TICKET_ASSIGN: 'ticket:assign',
  USER_READ: 'user:read',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  REPORT_READ: 'report:read',
  REPORT_EXPORT: 'report:export',
  SETTINGS_UPDATE: 'settings:update',
  INTEGRATIONS_MANAGE: 'integrations:manage',
} as const
export type Permission = (typeof Permission)[keyof typeof Permission]

export const Role = {
  ADMIN: 'Administrador',
  COORD: 'Coordenador',
  USER: 'Usuário',
  VIEWER: 'Visualizador',
} as const
export type Role = (typeof Role)[keyof typeof Role]

const rolePermissions: Record<Role, Permission[]> = {
  [Role.ADMIN]: Object.values(Permission),
  [Role.COORD]: [
    Permission.TICKET_CREATE,
    Permission.TICKET_READ,
    Permission.TICKET_UPDATE,
    Permission.TICKET_ASSIGN,
    Permission.REPORT_READ,
    Permission.REPORT_EXPORT,
  ],
  [Role.USER]: [
    Permission.TICKET_CREATE,
    Permission.TICKET_READ,
    Permission.TICKET_UPDATE,
  ],
  [Role.VIEWER]: [
    Permission.TICKET_READ,
    Permission.USER_READ,
  ],
}

export function hasPermission(user: AuthUser | null, permission: Permission): boolean {
  if (!user) return false
  const permissions = rolePermissions[user.role as Role] || []
  return permissions.includes(permission)
}

export function hasAnyPermission(user: AuthUser | null, permissions: Permission[]): boolean {
  if (!user) return false
  const userPermissions = rolePermissions[user.role as Role] || []
  return permissions.some(p => userPermissions.includes(p))
}

export function isAdmin(user: AuthUser | null): boolean {
  return user?.role === Role.ADMIN
}

export function canDeleteTicket(user: AuthUser | null): boolean {
  return hasPermission(user, Permission.TICKET_DELETE)
}

export function canAssignTicket(user: AuthUser | null): boolean {
  return hasPermission(user, Permission.TICKET_ASSIGN)
}