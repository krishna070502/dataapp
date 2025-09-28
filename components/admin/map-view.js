'use client'

import { useEffect, useState } from 'react'
import { MapPin, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function MapView({ shops, loading }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100">
        <div className="text-gray-500">Loading map...</div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!shops || shops.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-100 text-gray-500">
        <MapPin className="h-12 w-12 mb-2" />
        <div className="text-lg font-medium">No shops to display on map</div>
        <div className="text-sm mt-1">Add some shop data to see locations here</div>
      </div>
    )
  }

  // Filter shops with valid coordinates
  const validShops = shops.filter(shop => 
    !isNaN(parseFloat(shop.geoLat)) && !isNaN(parseFloat(shop.geoLong))
  )
  
  if (validShops.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-100 text-gray-500">
        <MapPin className="h-12 w-12 mb-2" />
        <div className="text-lg font-medium">No valid coordinates found</div>
        <div className="text-sm mt-1">Shop data needs valid latitude/longitude</div>
      </div>
    )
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

  const openInGoogleMaps = (lat, lng, shopName) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query=${encodeURIComponent(shopName)}`
    window.open(url, '_blank')
  }

  return (
    <div className="h-full w-full bg-white rounded-lg">
      <div className="p-4 border-b">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Shop Locations ({validShops.length} shops)</h3>
        <p className="text-sm text-gray-600">Click on any location to view in Google Maps</p>
      </div>
      
      <div className="h-full overflow-y-auto p-4 space-y-3" style={{ maxHeight: 'calc(100% - 80px)' }}>
        {validShops.map((shop) => {
          const lat = parseFloat(shop.geoLat)
          const lng = parseFloat(shop.geoLong)
          
          return (
            <div key={shop.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold text-lg text-gray-900">{shop.shopName}</h4>
                  <p className="text-gray-600">Owner: {shop.ownerName}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openInGoogleMaps(lat, lng, shop.shopName)}
                  className="flex items-center gap-1"
                >
                  <ExternalLink className="h-3 w-3" />
                  View on Map
                </Button>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-700 mb-3">
                <div>
                  <p><strong>Phone:</strong> {shop.phoneNumber}</p>
                  <p><strong>Daily Sale:</strong> {shop.dailySale} kg</p>
                  <p><strong>Sunday Sale:</strong> {shop.sundaySale} kg</p>
                </div>
                <div>
                  <p><strong>Price Type:</strong> {shop.price}</p>
                  <p><strong>Current Less:</strong> {shop.currentLess}</p>
                  {shop.previousSupplier && (
                    <p><strong>Previous Supplier:</strong> {shop.previousSupplier}</p>
                  )}
                </div>
              </div>
              
              <div className="text-xs text-gray-500 border-t pt-2">
                <p><strong>Location:</strong> {shop.location}</p>
                <p><strong>Coordinates:</strong> {lat.toFixed(6)}, {lng.toFixed(6)}</p>
                <p><strong>Collected by:</strong> {shop.collectedBy} on {formatDate(shop.timestamp)}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}