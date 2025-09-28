'use client'

import { useEffect, useState } from 'react'
import { MapPin } from 'lucide-react'

export default function MapView({ shops, loading }) {
  const [mounted, setMounted] = useState(false)
  const [MapComponents, setMapComponents] = useState(null)

  useEffect(() => {
    setMounted(true)
    
    // Dynamically import leaflet and react-leaflet
    const loadMapComponents = async () => {
      try {
        const leaflet = await import('leaflet')
        const reactLeaflet = await import('react-leaflet')
        
        // Fix leaflet default markers
        delete leaflet.default.Icon.Default.prototype._getIconUrl
        leaflet.default.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
        })
        
        setMapComponents({
          MapContainer: reactLeaflet.MapContainer,
          TileLayer: reactLeaflet.TileLayer,
          Marker: reactLeaflet.Marker,
          Popup: reactLeaflet.Popup
        })
      } catch (error) {
        console.error('Failed to load map components:', error)
      }
    }
    
    loadMapComponents()
  }, [])

  if (!mounted || !MapComponents) {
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
        <div>No shops to display on map</div>
        <div className="text-sm mt-1">Add some shop data to see locations here</div>
      </div>
    )
  }

  // Calculate map center (average of all shop coordinates)
  const validShops = shops.filter(shop => 
    !isNaN(parseFloat(shop.geoLat)) && !isNaN(parseFloat(shop.geoLong))
  )
  
  if (validShops.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-100 text-gray-500">
        <MapPin className="h-12 w-12 mb-2" />
        <div>No valid coordinates found</div>
        <div className="text-sm mt-1">Shop data needs valid latitude/longitude</div>
      </div>
    )
  }
  
  const centerLat = validShops.reduce((sum, shop) => sum + parseFloat(shop.geoLat), 0) / validShops.length
  const centerLng = validShops.reduce((sum, shop) => sum + parseFloat(shop.geoLong), 0) / validShops.length
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const { MapContainer, TileLayer, Marker, Popup } = MapComponents

  return (
    <div className="h-full w-full">
      <MapContainer
        center={[centerLat || 17.3850, centerLng || 78.4867]}
        zoom={10}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {validShops.map((shop) => {
          const lat = parseFloat(shop.geoLat)
          const lng = parseFloat(shop.geoLong)
          
          return (
            <Marker key={shop.id} position={[lat, lng]}>
              <Popup>
                <div className="p-2 min-w-64">
                  <h3 className="font-bold text-lg mb-2 text-gray-900">{shop.shopName}</h3>
                  <div className="space-y-1 text-sm text-gray-700">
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
    </div>
  )
}