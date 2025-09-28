-- Shiva Traders Database Setup Script
-- Run this in your Supabase SQL Editor: https://uinjducucecprwcsbidu.supabase.co

-- Drop existing tables if recreating (optional)
-- DROP TABLE IF EXISTS shops;
-- DROP TABLE IF EXISTS users;

-- Create users table
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'collector' CHECK (role IN ('admin', 'collector')),
  "createdAt" TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create shops table
CREATE TABLE shops (
  id TEXT PRIMARY KEY,
  "shopName" TEXT NOT NULL,
  "ownerName" TEXT NOT NULL,
  "previousSupplier" TEXT DEFAULT '',
  "dailySale" DECIMAL(10,2) DEFAULT 0,
  "sundaySale" DECIMAL(10,2) DEFAULT 0,
  "currentLess" DECIMAL(10,2) DEFAULT 0,
  price TEXT NOT NULL CHECK (price IN ('Amaravati', 'Paper')),
  "phoneNumber" TEXT NOT NULL,
  "geoLat" DECIMAL(10,8) NOT NULL,
  "geoLong" DECIMAL(11,8) NOT NULL,
  location TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  "collectedBy" TEXT DEFAULT 'Unknown'
);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE shops ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (for development)
-- Note: In production, you should create more restrictive policies

-- Users table policies
CREATE POLICY "Allow public read on users" ON users FOR SELECT USING (true);
CREATE POLICY "Allow public insert on users" ON users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on users" ON users FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on users" ON users FOR DELETE USING (true);

-- Shops table policies
CREATE POLICY "Allow public read on shops" ON shops FOR SELECT USING (true);
CREATE POLICY "Allow public insert on shops" ON shops FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update on shops" ON shops FOR UPDATE USING (true);
CREATE POLICY "Allow public delete on shops" ON shops FOR DELETE USING (true);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_shops_name ON shops("shopName");
CREATE INDEX idx_shops_owner ON shops("ownerName");
CREATE INDEX idx_shops_location ON shops(location);
CREATE INDEX idx_shops_timestamp ON shops(timestamp DESC);
CREATE INDEX idx_shops_geolocation ON shops("geoLat", "geoLong");

-- Insert a default admin user (optional)
-- You can uncomment and modify this after creating your first user through signup
-- INSERT INTO users (id, name, email, role) VALUES 
-- ('admin-user-id', 'Admin User', 'admin@shivatraders.com', 'admin');

-- Sample data (optional - remove in production)
-- INSERT INTO shops (
--   id, "shopName", "ownerName", "previousSupplier", "dailySale", "sundaySale", 
--   "currentLess", price, "phoneNumber", "geoLat", "geoLong", 
--   location, "collectedBy"
-- ) VALUES (
--   'sample-shop-1',
--   'Raj Poultry Store',
--   'Raj Kumar',
--   'Local Supplier',
--   25.5,
--   35.0,
--   2.5,
--   'Amaravati',
--   '9876543210',
--   17.3850,
--   78.4867,
--   'Hyderabad, Telangana, India',
--   'Data Collector'
-- );

COMMENT ON TABLE users IS 'User accounts with role-based access';
COMMENT ON TABLE shops IS 'Shop data collected by data collectors';
COMMENT ON COLUMN users.role IS 'User role: admin or collector';
COMMENT ON COLUMN shops.price IS 'Price type: Amaravati or Paper';