'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function AuthGuard({ children, requireAdmin = false }) {
  const { user, userProfile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/signin')
        return
      }
      
      if (requireAdmin && userProfile?.role !== 'admin') {
        router.push('/form')
        return
      }
      
      if (!requireAdmin && userProfile?.role === 'admin') {
        router.push('/admin/dashboard')
        return
      }
    }
  }, [user, userProfile, loading, requireAdmin, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!user || (requireAdmin && userProfile?.role !== 'admin')) {
    return null
  }

  return children
}