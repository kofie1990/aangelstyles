-- Angel Styles Database Schema
-- Run this in your Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types for booking status
CREATE TYPE booking_status AS ENUM (
  'pending_payment',
  'payment_submitted', 
  'payment_approved',
  'payment_rejected',
  'confirmed',
  'cancelled',
  'completed',
  'no_show'
);

CREATE TYPE payment_method AS ENUM (
  'momo',
  'bank_transfer', 
  'cash'
);

CREATE TYPE notification_type AS ENUM (
  'new_booking',
  'payment_submitted',
  'booking_cancelled'
);

-- Services table
CREATE TABLE services (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR NOT NULL,
  duration VARCHAR NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description TEXT,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Updated default services from Services.tsx
INSERT INTO services (name, duration, price, description) VALUES
  ('Frontal Installations', '2.5 hours', 180.00, 'Professional hair installations with flawless finish'),
  ('Closure Installations', '2.5 hours', 160.00, 'Professional hair installations with flawless finish'),
  ('Sidepart / Middlepart', '3 hours', 250.00, 'Expert sew-in styling for a sleek, elegant look'),
  ('Versatile', '4 hours', 380.00, 'Expert sew-in styling for a sleek, elegant look'),
  ('REVAMP', '1.5 hours', 100.00, 'Expert sew-in styling for a sleek, elegant look'),
  ('Frontal Pony', '2 hours', 220.00, 'Must arrive with hair cleaned, washed and blowdried'),
  ('Natural Pony', '1.5 hours', 150.00, 'Natural hair ponytail styling'),
  ('Curling', '1 hour', 60.00, 'Expert ponytail styling for a sleek, elegant look'),
  ('Crimping', '1 hour', 60.00, 'Expert ponytail styling for a sleek, elegant look'),
  ('Straightening', '1 hour', 60.00, 'Expert ponytail styling for a sleek, elegant look');

-- Stylists table
CREATE TABLE stylists (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR NOT NULL,
  display_name VARCHAR NOT NULL,
  email VARCHAR UNIQUE,
  phone VARCHAR,
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default stylist
-- Replace with your actual phone number
INSERT INTO stylists (name, display_name, email, phone) VALUES
  ('aangelstyles', 'Aangelstyles - Primary Stylist', 'hello@aangelstyles.com', '+233 59 322 3083');

-- Payment proofs table
CREATE TABLE payment_proofs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  payment_method payment_method NOT NULL,
  transaction_ref VARCHAR NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  file_url VARCHAR,
  file_name VARCHAR,
  notes TEXT,
  uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Bookings table
CREATE TABLE bookings (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  
  -- Client information
  client_name VARCHAR NOT NULL,
  email VARCHAR NOT NULL,
  phone VARCHAR NOT NULL,
  
  -- Service information
  service_id UUID REFERENCES services(id),
  service_name VARCHAR NOT NULL, -- Store name for history
  stylist_id UUID REFERENCES stylists(id),
  stylist_name VARCHAR NOT NULL, -- Store name for history
  
  -- Appointment details
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  duration VARCHAR,
  price DECIMAL(10,2),
  
  -- Booking status and notes
  status booking_status DEFAULT 'pending_payment',
  client_notes TEXT,
  admin_notes TEXT,
  
  -- Payment information
  deposit_required DECIMAL(10,2) DEFAULT 50.00,
  payment_proof_id UUID REFERENCES payment_proofs(id),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin notifications table
CREATE TABLE admin_notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  type notification_type NOT NULL,
  title VARCHAR NOT NULL,
  message TEXT NOT NULL,
  booking_id UUID REFERENCES bookings(id),
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_appointment_date ON bookings(appointment_date);
CREATE INDEX idx_bookings_created_at ON bookings(created_at);
CREATE INDEX idx_notifications_read ON admin_notifications(read);
CREATE INDEX idx_notifications_created_at ON admin_notifications(created_at);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to tables
CREATE TRIGGER update_bookings_updated_at 
    BEFORE UPDATE ON bookings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_services_updated_at 
    BEFORE UPDATE ON services 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_stylists_updated_at 
    BEFORE UPDATE ON stylists 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) policies
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE stylists ENABLE ROW LEVEL SECURITY;

-- Allow public access to services and stylists (read-only)
CREATE POLICY "Allow public read access to services" ON services
  FOR SELECT USING (active = true);

CREATE POLICY "Allow public read access to stylists" ON stylists
  FOR SELECT USING (active = true);

-- Allow anyone to create bookings and payment proofs
CREATE POLICY "Allow anyone to create bookings" ON bookings
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow anyone to create payment proofs" ON payment_proofs
  FOR INSERT WITH CHECK (true);

-- Allow anyone to read their own bookings (by email/phone)
CREATE POLICY "Allow read own bookings" ON bookings
  FOR SELECT USING (true); -- For now, allow all reads. In production, filter by user

-- Allow anyone to update payment_proof_id on bookings (for payment submission)
CREATE POLICY "Allow payment proof updates" ON bookings
  FOR UPDATE USING (true)
  WITH CHECK (true);

-- Admin notifications - allow all access for now (in production, restrict to admin users)
CREATE POLICY "Allow notification access" ON admin_notifications
  FOR ALL USING (true);

-- Storage bucket for payment receipts
INSERT INTO storage.buckets (id, name, public) VALUES ('payment-receipts', 'payment-receipts', false);

-- Storage policy for payment receipts
CREATE POLICY "Allow authenticated uploads" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'payment-receipts');

CREATE POLICY "Allow authenticated reads" ON storage.objects
  FOR SELECT USING (bucket_id = 'payment-receipts');