export type UserProfile = {
  id: string
  full_name: string
  role: 'admin' | 'user'
  is_active: boolean
  created_at: string
  email?: string
}