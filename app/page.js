'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Loading from '@/components/ui/loading'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertCircle, Database, Settings } from 'lucide-react'

export default function HomePage() {
  const { user, userProfile, loading } = useAuth()
  const router = useRouter()
  const [redirecting, setRedirecting] = useState(false)
  const [showDatabaseWarning, setShowDatabaseWarning] = useState(false)

  useEffect(() => {
    const redirect = async () => {
      if (!loading && !redirecting) {
        setRedirecting(true)
        
        if (!user) {
          router.push('/signin')
        } else if (userProfile?.role === 'admin') {
          router.push('/admin/dashboard')
        } else if (userProfile?.role === 'collector') {
          router.push('/form')
        } else if (user && !userProfile) {
          // User exists but no profile found - likely database tables missing
          setShowDatabaseWarning(true)
          setRedirecting(false)
        }
      }
    }

    redirect()
  }, [user, userProfile, loading, router, redirecting])

  if (loading) {
    return <Loading />
  }

  if (showDatabaseWarning) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
              <AlertCircle className="h-6 w-6 text-yellow-600" />
            </div>
            <CardTitle className="text-xl font-bold text-gray-900">Database Setup Required</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600">
              The database tables haven't been created yet. Please follow these steps:
            </p>
            <div className="text-left space-y-2 bg-gray-50 p-4 rounded-lg">
              <p className="text-sm"><strong>1.</strong> Go to your Supabase dashboard</p>
              <p className="text-sm"><strong>2.</strong> Navigate to SQL Editor</p>
              <p className="text-sm"><strong>3.</strong> Run the SQL script from <code>/app/supabase-setup.sql</code></p>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => window.open('https://uinjducucecprwcsbidu.supabase.co', '_blank')}
                className="flex items-center gap-2 flex-1"
              >
                <Database className="h-4 w-4" />
                Open Supabase
              </Button>
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                className="flex items-center gap-2"
              >
                <Settings className="h-4 w-4" />
                Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (redirecting) {
    return <Loading />
  }

  return <Loading />
}