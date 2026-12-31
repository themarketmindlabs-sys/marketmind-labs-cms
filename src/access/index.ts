import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

export type Role = 'admin' | 'editor' | 'contributor'

export const hasRole = (req: PayloadRequest, ...roles: Role[]): boolean => {
  const user = req.user as { roles?: Role[] } | null
  return !!user?.roles?.some((r) => roles.includes(r))
}

/** Anyone logged in to the dashboard */
export const authenticated: Access = ({ req }) => Boolean(req.user)

export const adminOnly: Access = ({ req }) => hasRole(req, 'admin')
export const adminOrEditor: Access = ({ req }) => hasRole(req, 'admin', 'editor')
export const adminFieldOnly: FieldAccess = ({ req }) => hasRole(req, 'admin')

/** Public can read published docs; dashboard users can read drafts too */
export const publishedOrAuthenticated: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}

/** Contributors may create and edit drafts; only editors/admins publish */
export const canWriteContent: Access = ({ req }) => hasRole(req, 'admin', 'editor', 'contributor')

/** Contributors can only update their own items; editors and admins can update all */
export const canUpdateContent: Access = ({ req }) => {
  if (hasRole(req, 'admin', 'editor')) return true
  if (hasRole(req, 'contributor') && req.user) return { createdBy: { equals: req.user.id } }
  return false
}

/** Public read for simple content that has a `visible` switch */
export const visibleOrAuthenticated: Access = ({ req }) => {
  if (req.user) return true
  return { visible: { equals: true } }
}


/** Admins/editors read all; contributors read published and own drafts. */
export const publishedOrOwned: Access = ({ req }): boolean | Where => {
  if (hasRole(req, 'admin', 'editor')) return true

  if (hasRole(req, 'contributor') && req.user) {
    return {
      or: [
        { _status: { equals: 'published' } },
        { createdBy: { equals: req.user.id } },
      ],
    }
  }

  return { _status: { equals: 'published' } }
}

/** Only admins/editors can read unpublished global and page content. */
export const publishedOrPrivileged: Access = ({ req }) => {
  if (hasRole(req, 'admin', 'editor')) return true
  return { _status: { equals: 'published' } }
}
