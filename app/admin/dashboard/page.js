'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import AuthGuard from '@/components/auth/auth-guard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { signOutUser } from '@/lib/supabase'
import { LogOut, Search, Map, Table as TableIcon, Users, BarChart3, Phone, MapPin } from 'lucide-react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'

// Dynamically import MapView to avoid SSR issues
const MapView = dynamic(() => import('@/components/admin/map-view'), { ssr: false })

export default function AdminDashboard() {
  const { userProfile } = useAuth()
  const router = useRouter()
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('timestamp')
  const [sortOrder, setSortOrder] = useState('desc')
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0
  })
  const [activeTab, setActiveTab] = useState('table')

  const fetchShops = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        search,
        sortBy,
        sortOrder
      })

      const response = await fetch(`/api/shops?${params}`)
      if (!response.ok) {
        throw new Error('Failed to fetch shops')
      }

      const result = await response.json()
      setShops(result.data || [])
      setPagination(result.pagination || pagination)
    } catch (error) {
      console.error('Error fetching shops:', error)
      toast.error('Failed to fetch shop data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchShops()
  }, [pagination.page, search, sortBy, sortOrder])

  const handleSignOut = async () => {
    try {
      await signOutUser()
      router.push('/signin')
    } catch (error) {
      toast.error('Failed to sign out')
    }
  }

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }))
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatPhoneNumber = (phone) => {
    return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1-$2-$3')
  }

  return (
    <AuthGuard requireAdmin={true}>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Shiva Traders Admin</h1>
                <p className="text-gray-600">Shop Data Management Dashboard</p>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => router.push('/admin/users')}
                  className="flex items-center gap-2"
                >
                  <Users className="h-4 w-4" />
                  Users
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push('/admin/analytics')}
                  className="flex items-center gap-2"
                >
                  <BarChart3 className="h-4 w-4" />
                  Analytics
                </Button>
                <span className="text-sm text-gray-600">Welcome, {userProfile?.name}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleSignOut}
                  className="flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <TableIcon className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Total Shops</p>
                    <p className="text-2xl font-bold text-gray-900">{pagination.total}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <MapPin className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">This Page</p>
                    <p className="text-2xl font-bold text-gray-900">{shops.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Phone className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Avg Daily Sale</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {shops.length > 0 
                        ? (shops.reduce((sum, shop) => sum + (shop.dailySale || 0), 0) / shops.length).toFixed(1)
                        : '0.0'
                      } kg
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="p-2 bg-orange-100 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-orange-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pages</p>
                    <p className="text-2xl font-bold text-gray-900">{pagination.pages}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <CardTitle>Shop Submissions</CardTitle>
                <div className="flex items-center gap-2">
                  <Button
                    variant={activeTab === 'table' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveTab('table')}
                    className="flex items-center gap-2"
                  >
                    <TableIcon className="h-4 w-4" />
                    Table
                  </Button>
                  <Button
                    variant={activeTab === 'map' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveTab('map')}
                    className="flex items-center gap-2"
                  >
                    <Map className="h-4 w-4" />
                    Map
                  </Button>
                </div>
              </div>
              
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search shops, owners, or locations..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="timestamp">Date</SelectItem>
                    <SelectItem value="shopName">Shop Name</SelectItem>
                    <SelectItem value="ownerName">Owner</SelectItem>
                    <SelectItem value="location">Location</SelectItem>
                    <SelectItem value="dailySale">Daily Sale</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={sortOrder} onValueChange={setSortOrder}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="desc">Newest</SelectItem>
                    <SelectItem value="asc">Oldest</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {activeTab === 'table' && (
                <div className="mt-0">
                  {loading ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Shop Name</TableHead>
                              <TableHead>Owner</TableHead>
                              <TableHead>Phone</TableHead>
                              <TableHead>Daily Sale</TableHead>
                              <TableHead>Sunday Sale</TableHead>
                              <TableHead>Price Type</TableHead>
                              <TableHead>Previous Supplier</TableHead>
                              <TableHead>Location</TableHead>
                              <TableHead>Collected By</TableHead>
                              <TableHead>Date</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {shops.map((shop) => (
                              <TableRow key={shop.id}>
                                <TableCell className="font-medium">{shop.shopName}</TableCell>
                                <TableCell>{shop.ownerName}</TableCell>
                                <TableCell>{formatPhoneNumber(shop.phoneNumber)}</TableCell>
                                <TableCell>{shop.dailySale} kg</TableCell>
                                <TableCell>{shop.sundaySale} kg</TableCell>
                                <TableCell>
                                  <Badge variant={shop.price === 'Amaravati' ? 'default' : 'secondary'}>
                                    {shop.price}
                                  </Badge>
                                </TableCell>
                                <TableCell>{shop.previousSupplier || 'None'}</TableCell>
                                <TableCell className="max-w-xs truncate" title={shop.location}>
                                  {shop.location}
                                </TableCell>
                                <TableCell>{shop.collectedBy}</TableCell>
                                <TableCell>{formatDate(shop.timestamp)}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                      
                      {/* Pagination */}
                      {pagination.pages > 1 && (
                        <div className="flex items-center justify-between mt-6">
                          <p className="text-sm text-gray-700">
                            Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                            {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                            {pagination.total} results
                          </p>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePageChange(pagination.page - 1)}
                              disabled={pagination.page <= 1}
                            >
                              Previous
                            </Button>
                            <span className="flex items-center px-3 text-sm">
                              Page {pagination.page} of {pagination.pages}
                            </span>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handlePageChange(pagination.page + 1)}
                              disabled={pagination.page >= pagination.pages}
                            >
                              Next
                            </Button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
              
              {activeTab === 'map' && (
                <div className="mt-0">
                  <div className="h-96 rounded-lg overflow-hidden">
                    <MapView shops={shops} loading={loading} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  )
}