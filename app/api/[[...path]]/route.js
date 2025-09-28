import { NextResponse } from 'next/server'
import { supabase, initializeDatabase } from '../../../lib/supabase.js'
import { v4 as uuidv4 } from 'uuid'

// Initialize database on server start
initializeDatabase()

export async function GET(request) {
  const { pathname, searchParams } = new URL(request.url)
  const path = pathname.replace('/api/', '')

  try {
    switch (path) {
      case 'shops':
        return handleGetShops(searchParams)
      case 'users':
        return handleGetUsers(searchParams)
      case 'analytics':
        return handleGetAnalytics()
      default:
        return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
    }
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request) {
  const { pathname } = new URL(request.url)
  const path = pathname.replace('/api/', '')

  try {
    const body = await request.json()

    switch (path) {
      case 'shops':
        return handleCreateShop(body)
      case 'users':
        return handleCreateUser(body)
      default:
        return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
    }
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request) {
  const { pathname } = new URL(request.url)
  const path = pathname.replace('/api/', '')

  try {
    const body = await request.json()
    const pathParts = path.split('/')

    if (pathParts[0] === 'users' && pathParts[1]) {
      return handleUpdateUser(pathParts[1], body)
    }

    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request) {
  const { pathname } = new URL(request.url)
  const path = pathname.replace('/api/', '')

  try {
    const pathParts = path.split('/')

    if (pathParts[0] === 'users' && pathParts[1]) {
      return handleDeleteUser(pathParts[1])
    }

    return NextResponse.json({ error: 'Endpoint not found' }, { status: 404 })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Shop handlers
async function handleGetShops(searchParams) {
  const page = parseInt(searchParams.get('page')) || 1
  const limit = parseInt(searchParams.get('limit')) || 10
  const search = searchParams.get('search') || ''
  const sortBy = searchParams.get('sortBy') || 'timestamp'
  const sortOrder = searchParams.get('sortOrder') || 'desc'

  const offset = (page - 1) * limit

  let query = supabase
    .from('shops')
    .select('*', { count: 'exact' })

  // Search filter
  if (search) {
    query = query.or(`shopName.ilike.%${search}%,ownerName.ilike.%${search}%,location.ilike.%${search}%`)
  }

  // Sorting
  const ascending = sortOrder === 'asc'
  query = query.order(sortBy, { ascending })

  // Pagination
  query = query.range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) {
    console.error('Error fetching shops:', error)
    return NextResponse.json({ error: 'Failed to fetch shops' }, { status: 500 })
  }

  return NextResponse.json({
    data: data || [],
    pagination: {
      page,
      limit,
      total: count || 0,
      pages: Math.ceil((count || 0) / limit)
    }
  })
}

async function handleCreateShop(shopData) {
  const shop = {
    id: uuidv4(),
    shopName: shopData.shopName,
    ownerName: shopData.ownerName,
    previousSupplier: shopData.previousSupplier || '',
    dailySale: shopData.dailySale || 0,
    sundaySale: shopData.sundaySale || 0,
    currentLess: shopData.currentLess || 0,
    price: shopData.price,
    phoneNumber: shopData.phoneNumber,
    geoLat: shopData.geoLat,
    geoLong: shopData.geoLong,
    location: shopData.location,
    timestamp: shopData.timestamp || new Date().toISOString(),
    collectedBy: shopData.collectedBy || 'Unknown'
  }

  const { data, error } = await supabase
    .from('shops')
    .insert([shop])
    .select()
    .single()

  if (error) {
    console.error('Error creating shop:', error)
    return NextResponse.json({ error: 'Failed to create shop' }, { status: 500 })
  }

  return NextResponse.json({ success: true, data })
}

// User handlers
async function handleGetUsers(searchParams) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching users:', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }

  return NextResponse.json(data || [])
}

async function handleCreateUser(userData) {
  const user = {
    id: uuidv4(),
    name: userData.name,
    email: userData.email,
    role: userData.role || 'collector'
  }

  const { data, error } = await supabase
    .from('users')
    .insert([user])
    .select()
    .single()

  if (error) {
    console.error('Error creating user:', error)
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
  }

  return NextResponse.json({ success: true, data })
}

async function handleUpdateUser(userId, userData) {
  const { data, error } = await supabase
    .from('users')
    .update({
      name: userData.name,
      role: userData.role
    })
    .eq('id', userId)
    .select()
    .single()

  if (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
  }

  return NextResponse.json({ success: true, data })
}

async function handleDeleteUser(userId) {
  const { error } = await supabase
    .from('users')
    .delete()
    .eq('id', userId)

  if (error) {
    console.error('Error deleting user:', error)
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}

// Analytics handler
async function handleGetAnalytics() {
  try {
    // Get total shops
    const { count: totalShops } = await supabase
      .from('shops')
      .select('*', { count: 'exact', head: true })

    // Get shops by location (top 10)
    const { data: locationData } = await supabase
      .from('shops')
      .select('location')

    // Group by location
    const locationStats = {}
    locationData?.forEach(shop => {
      const location = shop.location || 'Unknown'
      locationStats[location] = (locationStats[location] || 0) + 1
    })

    const topLocations = Object.entries(locationStats)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([location, count]) => ({ location, count }))

    // Get shops by previous supplier
    const { data: supplierData } = await supabase
      .from('shops')
      .select('previousSupplier')

    const supplierStats = {}
    supplierData?.forEach(shop => {
      const supplier = shop.previousSupplier || 'None'
      supplierStats[supplier] = (supplierStats[supplier] || 0) + 1
    })

    const topSuppliers = Object.entries(supplierStats)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([supplier, count]) => ({ supplier, count }))

    // Get daily sales trends (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const { data: dailyData } = await supabase
      .from('shops')
      .select('timestamp, dailySale')
      .gte('timestamp', thirtyDaysAgo.toISOString())
      .order('timestamp', { ascending: true })

    const dailyTrends = {}
    dailyData?.forEach(shop => {
      const date = new Date(shop.timestamp).toISOString().split('T')[0]
      if (!dailyTrends[date]) {
        dailyTrends[date] = { date, totalSale: 0, count: 0 }
      }
      dailyTrends[date].totalSale += shop.dailySale || 0
      dailyTrends[date].count += 1
    })

    const salesTrends = Object.values(dailyTrends)
      .map(trend => ({
        ...trend,
        averageSale: trend.count > 0 ? trend.totalSale / trend.count : 0
      }))
      .sort((a, b) => new Date(a.date) - new Date(b.date))

    return NextResponse.json({
      totalShops: totalShops || 0,
      topLocations,
      topSuppliers,
      salesTrends
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}