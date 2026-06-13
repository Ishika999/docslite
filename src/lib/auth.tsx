'use client'
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { supabase, User } from './supabase'

type AuthContextType = {
  currentUser: User | null
  allUsers: User[]
  switchUser: (userId: string) => void
  loading: boolean
  loadError: string | null
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  allUsers: [],
  switchUser: () => {},
  loading: true,
  loadError: null,
})

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    async function loadUsers() {
      const { data, error } = await supabase.from('users').select('*').order('name')
      if (error) {
        console.error('Failed to load users:', error.message)
        setLoadError(
          'Could not connect to Supabase. Run schema.sql in your Supabase SQL Editor, then restart the dev server.'
        )
        setLoading(false)
        return
      }
      if (!data || data.length === 0) {
        setLoadError(
          'Users exist in Supabase but the app cannot read them. In SQL Editor, run: alter table users disable row level security; (and same for documents, shares). Then refresh.'
        )
        setLoading(false)
        return
      }
      setAllUsers(data)
      const savedId = localStorage.getItem('docslite_user_id')
      const saved = savedId ? data.find((u: User) => u.id === savedId) : null
      setCurrentUser(saved || data[0])
      setLoading(false)
    }
    loadUsers()
  }, [])

  function switchUser(userId: string) {
    const user = allUsers.find(u => u.id === userId)
    if (user) {
      setCurrentUser(user)
      localStorage.setItem('docslite_user_id', userId)
    }
  }

  return (
    <AuthContext.Provider value={{ currentUser, allUsers, switchUser, loading, loadError }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
