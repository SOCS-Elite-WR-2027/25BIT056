export const ROLES = {
  ADMIN: 'admin',
  COORDINATOR: 'coordinator',
  MEMBER: 'member',
}

export const ROLE_META = {
  admin: {
    label: 'Admin',
    badge: 'bg-brand-50 text-brand-700 ring-brand-200',
    description: 'Full access to manage initiatives, milestones, users, and system settings.',
  },
  coordinator: {
    label: 'Coordinator',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    description: 'Can create & edit initiatives, manage milestones, and post updates.',
  },
  member: {
    label: 'Community Member',
    badge: 'bg-slate-100 text-slate-700 ring-slate-200',
    description: 'Can browse initiatives, track progress, and post community updates.',
  },
}

export const PERMISSIONS = {
  create_initiative: [ROLES.ADMIN, ROLES.COORDINATOR],
  edit_initiative: [ROLES.ADMIN, ROLES.COORDINATOR],
  delete_initiative: [ROLES.ADMIN],
  manage_milestones: [ROLES.ADMIN, ROLES.COORDINATOR],
  post_update: [ROLES.ADMIN, ROLES.COORDINATOR, ROLES.MEMBER],
  manage_settings: [ROLES.ADMIN],
}

export function hasPermission(role, permission) {
  const allowed = PERMISSIONS[permission] || []
  return allowed.includes(role || ROLES.MEMBER)
}
