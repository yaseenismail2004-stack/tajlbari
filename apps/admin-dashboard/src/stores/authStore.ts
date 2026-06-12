import { create } from 'zustand'

interface User {
  id: string
  email: string
  name?: string
  role: string
}

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  login: (token: string, user: User) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('tajlbari_token'),
  user: null,
  isAuthenticated: !!localStorage.getItem('tajlbari_token'),
  login: (token, user) => {
    localStorage.setItem('tajlbari_token', token)
    set({ token, user, isAuthenticated: true })
  },
  logout: () => {
    localStorage.removeItem('tajlbari_token')
    set({ token: null, user: null, isAuthenticated: false })
  },
}))
