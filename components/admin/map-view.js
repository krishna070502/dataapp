'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'

// Dynamically import react-leaflet components to avoid SSR issues
const MapContainer = dynamic(() => import('react-leaflet').then(mod => mod.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then(mod => mod.TileLayer), { ssr: false })
const Marker = dynamic(() => import('react-leaflet').then(mod => mod.Marker), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then(mod => mod.Popup), { ssr: false })

// Fix for default markers - only run on client side
const fixLeafletIcons = () => {
  if (typeof window !== 'undefined') {
    const L = require('leaflet')
    delete L.Icon.Default.prototype._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
    })
  }
}

export default function MapView({ shops, loading }) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fixLeafletIcons()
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
      <div className="flex items-center justify-center h-full bg-gray-100">
        <div className="text-gray-500">No shops to display on map</div>
      </div>
    )
  }

  // Calculate map center (average of all shop coordinates)
  const centerLat = shops.reduce((sum, shop) => sum + (parseFloat(shop.geoLat) || 0), 0) / shops.length
  const centerLng = shops.reduce((sum, shop) => sum + (parseFloat(shop.geoLong) || 0), 0) / shops.length
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <MapContainer
      center={[centerLat || 17.3850, centerLng || 78.4867]} // Default to Hyderabad if no data
      zoom={10}
      style={{ height: '100%', width: '100%' }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {shops.map((shop) => {
        const lat = parseFloat(shop.geoLat)
        const lng = parseFloat(shop.geoLong)
        
        // Skip invalid coordinates
        if (isNaN(lat) || isNaN(lng)) return null
        
        return (
          <Marker key={shop.id} position={[lat, lng]}>
            <Popup>
              <div className="p-2 min-w-64">
                <h3 className="font-bold text-lg mb-2">{shop.shopName}</h3>
                <div className="space-y-1 text-sm">
                  <p><strong>Owner:</strong> {shop.ownerName}</p>
                  <p><strong>Phone:</strong> {shop.phoneNumber}</p>
                  <p><strong>Daily Sale:</strong> {shop.dailySale} kg</p>
                  <p><strong>Sunday Sale:</strong> {shop.sundaySale} kg</p>
                  <p><strong>Price Type:</strong> {shop.price}</p>
                  {shop.previousSupplier && (
                    <p><strong>Previous Supplier:</strong> {shop.previousSupplier}</p>
                  )}
                  <p><strong>Current Less:</strong> {shop.currentLess}</p>
                  <p><strong>Location:</strong> {shop.location}</p>
                  <p><strong>Collected By:</strong> {shop.collectedBy}</p>
                  <p><strong>Date:</strong> {formatDate(shop.timestamp)}</p>
                </div>
              </div>
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
  )
}