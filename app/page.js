'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import Loading from '@/components/ui/loading'

export default function HomePage() {
  const { user, userProfile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push('/signin')
      } else if (userProfile?.role === 'admin') {
        router.push('/admin/dashboard')
      } else if (userProfile?.role === 'collector') {
        router.push('/form')
      }
    }
  }, [user, userProfile, loading, router])

  if (loading) {
    return <Loading />
  }

  return <Loading />
}