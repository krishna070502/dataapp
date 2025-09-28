'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/auth-context'
import AuthGuard from '@/components/auth/auth-guard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { signOutUser } from '@/lib/supabase'
import { LogOut, MapPin, Store } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function DataCollectionForm() {
  const { userProfile } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState({
    shopName: '',
    ownerName: '',
    previousSupplier: '',
    dailySale: '',
    sundaySale: '',
    currentLess: '',
    price: '',
    phoneNumber: ''
  })
  const [loading, setLoading] = useState(false)
  const [locationLoading, setLocationLoading] = useState(false)
  const [location, setLocation] = useState(null)

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const getLocation = async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser')
      return
    }

    setLocationLoading(true)
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        
        try {
          // Reverse geocoding using Nominatim (free service)
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
          )
          const data = await response.json()
          
          const locationData = {
            latitude,
            longitude,
            address: data.display_name || `${latitude}, ${longitude}`
          }
          
          setLocation(locationData)
          toast.success('Location captured successfully!')
        } catch (error) {
          console.error('Reverse geocoding error:', error)
          setLocation({
            latitude,
            longitude,
            address: `${latitude}, ${longitude}`
          })
          toast.success('Location captured (coordinates only)')
        } finally {
          setLocationLoading(false)
        }
      },
      (error) => {
        console.error('Geolocation error:', error)
        toast.error('Unable to get location. Please enable location permissions.')
        setLocationLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    )
  }

  const validatePhoneNumber = (phone) => {
    const phoneRegex = /^[0-9]{10,12}$/
    return phoneRegex.test(phone.replace(/[^0-9]/g, ''))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!validatePhoneNumber(formData.phoneNumber)) {
      toast.error('Please enter a valid 10-12 digit phone number')
      return
    }
    
    if (!location) {
      toast.error('Please capture location before submitting')
      return
    }

    setLoading(true)

    try {
      const shopData = {
        shopName: formData.shopName,
        ownerName: formData.ownerName,
        previousSupplier: formData.previousSupplier,
        dailySale: parseFloat(formData.dailySale) || 0,
        sundaySale: parseFloat(formData.sundaySale) || 0,
        currentLess: parseFloat(formData.currentLess) || 0,
        price: formData.price,
        phoneNumber: formData.phoneNumber,
        geoLat: location.latitude,
        geoLong: location.longitude,
        location: location.address,
        timestamp: new Date().toISOString(),
        collectedBy: userProfile?.name || 'Unknown'
      }

      const response = await fetch('/api/shops', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(shopData)
      })

      if (!response.ok) {
        throw new Error('Failed to submit shop data')
      }

      toast.success('Shop data submitted successfully!')
      
      // Reset form
      setFormData({
        shopName: '',
        ownerName: '',
        previousSupplier: '',
        dailySale: '',
        sundaySale: '',
        currentLess: '',
        price: '',
        phoneNumber: ''
      })
      setLocation(null)
    } catch (error) {
      console.error('Submit error:', error)
      toast.error(error.message || 'Failed to submit shop data')
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    try {
      await signOutUser()
      router.push('/signin')
    } catch (error) {
      toast.error('Failed to sign out')
    }
  }

  return (
    <AuthGuard requireAdmin={false}>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Shiva Traders</h1>
              <p className="text-gray-600 mt-1">Shop Data Collection</p>
            </div>
            <div className="flex items-center gap-4">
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

          <Card className="shadow-lg">
            <CardHeader className="bg-white border-b">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Store className="h-5 w-5" />
                New Shop Registration
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 bg-white">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="shopName" className="text-sm font-medium text-gray-700">
                      Shop Name *
                    </Label>
                    <Input
                      id="shopName"
                      type="text"
                      value={formData.shopName}
                      onChange={(e) => handleInputChange('shopName', e.target.value)}
                      required
                      className="mt-1 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Enter shop name"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="ownerName" className="text-sm font-medium text-gray-700">
                      Owner Name *
                    </Label>
                    <Input
                      id="ownerName"
                      type="text"
                      value={formData.ownerName}
                      onChange={(e) => handleInputChange('ownerName', e.target.value)}
                      required
                      className="mt-1 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Enter owner name"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="previousSupplier" className="text-sm font-medium text-gray-700">
                      Previous Supplier
                    </Label>
                    <Input
                      id="previousSupplier"
                      type="text"
                      value={formData.previousSupplier}
                      onChange={(e) => handleInputChange('previousSupplier', e.target.value)}
                      className="mt-1 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      placeholder="Enter previous supplier name"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="phoneNumber" className="text-sm font-medium text-gray-700">
                      Phone Number *
                    </Label>
                    <Input
                      id="phoneNumber"
                      type="tel"
                      value={formData.phoneNumber}
                      onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                      required
                      className="mt-1 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      placeholder="10-12 digit phone number"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="dailySale" className="text-sm font-medium text-gray-700">
                      Daily Sale (kg)
                    </Label>
                    <Input
                      id="dailySale"
                      type="number"
                      min="0"
                      step="0.1"
                      value={formData.dailySale}
                      onChange={(e) => handleInputChange('dailySale', e.target.value)}
                      className="mt-1 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      placeholder="0.0"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="sundaySale" className="text-sm font-medium text-gray-700">
                      Sunday Sale (kg)
                    </Label>
                    <Input
                      id="sundaySale"
                      type="number"
                      min="0"
                      step="0.1"
                      value={formData.sundaySale}
                      onChange={(e) => handleInputChange('sundaySale', e.target.value)}
                      className="mt-1 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      placeholder="0.0"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="currentLess" className="text-sm font-medium text-gray-700">
                      Current Less
                    </Label>
                    <Input
                      id="currentLess"
                      type="number"
                      min="0"
                      step="0.1"
                      value={formData.currentLess}
                      onChange={(e) => handleInputChange('currentLess', e.target.value)}
                      className="mt-1 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      placeholder="0.0"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="price" className="text-sm font-medium text-gray-700">
                    Price Type *
                  </Label>
                  <Select value={formData.price} onValueChange={(value) => handleInputChange('price', value)}>
                    <SelectTrigger className="mt-1 rounded-lg border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue placeholder="Select price type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Amaravati">Amaravati</SelectItem>
                      <SelectItem value="Paper">Paper</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Location Section */}
                <div className="border-t pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <Label className="text-sm font-medium text-gray-700">
                      Location *
                    </Label>
                    <Button
                      type="button"
                      onClick={getLocation}
                      disabled={locationLoading}
                      variant="outline"
                      className="flex items-center gap-2"
                    >
                      <MapPin className="h-4 w-4" />
                      {locationLoading ? 'Getting Location...' : 'Capture Location'}
                    </Button>
                  </div>
                  
                  {location && (
                    <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-800 font-medium">Location Captured:</p>
                      <p className="text-sm text-green-700 mt-1">{location.address}</p>
                      <p className="text-xs text-green-600 mt-1">
                        Coordinates: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-6 border-t">
                  <Button
                    type="submit"
                    disabled={loading || !location}
                    className="px-8 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium"
                  >
                    {loading ? 'Submitting...' : 'Submit Shop Data'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AuthGuard>
  )
}