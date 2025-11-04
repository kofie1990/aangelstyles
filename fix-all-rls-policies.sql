-- Complete RLS Policy Fix for Anonymous Bookings
-- Run this entire script in your Supabase SQL Editor

-- ============================================
-- 1. FIX PAYMENT_PROOFS TABLE
-- ============================================

-- Drop all existing policies on payment_proofs
DROP POLICY IF EXISTS "Allow anyone to create payment proofs" ON payment_proofs;
DROP POLICY IF EXISTS "Allow file URL updates" ON payment_proofs;
DROP POLICY IF EXISTS "Enable insert for anon users" ON payment_proofs;
DROP POLICY IF EXISTS "Enable read for authenticated users" ON payment_proofs;
DROP POLICY IF EXISTS "Allow public insert on payment_proofs" ON payment_proofs;
DROP POLICY IF EXISTS "Allow public update on payment_proofs" ON payment_proofs;
DROP POLICY IF EXISTS "Allow authenticated read on payment_proofs" ON payment_proofs;

-- Create new policies for payment_proofs
CREATE POLICY "payment_proofs_insert_policy"
ON payment_proofs
FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "payment_proofs_update_policy"
ON payment_proofs
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

CREATE POLICY "payment_proofs_select_policy"
ON payment_proofs
FOR SELECT
TO authenticated
USING (true);

-- ============================================
-- 2. FIX BOOKINGS TABLE
-- ============================================

-- Drop all existing policies on bookings
DROP POLICY IF EXISTS "Allow anyone to create bookings" ON bookings;
DROP POLICY IF EXISTS "Allow payment proof updates" ON bookings;
DROP POLICY IF EXISTS "Allow read own bookings" ON bookings;

-- Create new policies for bookings
CREATE POLICY "bookings_insert_policy"
ON bookings
FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "bookings_update_policy"
ON bookings
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

CREATE POLICY "bookings_select_policy"
ON bookings
FOR SELECT
TO authenticated
USING (true);

-- ============================================
-- 3. FIX STORAGE POLICIES
-- ============================================

-- Drop existing storage policies
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated reads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public uploads to payment-receipts" ON storage.objects;
DROP POLICY IF EXISTS "Allow public reads from payment-receipts" ON storage.objects;

-- Create new storage policies
CREATE POLICY "storage_insert_policy"
ON storage.objects
FOR INSERT
TO public
WITH CHECK (bucket_id = 'payment-receipts');

CREATE POLICY "storage_select_policy"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'payment-receipts');

CREATE POLICY "storage_update_policy"
ON storage.objects
FOR UPDATE
TO public
USING (bucket_id = 'payment-receipts')
WITH CHECK (bucket_id = 'payment-receipts');

-- Make payment-receipts bucket public
UPDATE storage.buckets 
SET public = true 
WHERE id = 'payment-receipts';

-- ============================================
-- 4. VERIFY ALL POLICIES
-- ============================================

-- Check payment_proofs policies
SELECT 'payment_proofs policies:' as info;
SELECT tablename, policyname, cmd, roles
FROM pg_policies 
WHERE tablename = 'payment_proofs'
ORDER BY policyname;

-- Check bookings policies
SELECT 'bookings policies:' as info;
SELECT tablename, policyname, cmd, roles
FROM pg_policies 
WHERE tablename = 'bookings'
ORDER BY policyname;

-- Check storage policies
SELECT 'storage policies:' as info;
SELECT tablename, policyname, cmd, roles
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage'
ORDER BY policyname;

-- ============================================
-- DONE!
-- ============================================
-- Your booking system should now work for anonymous users
