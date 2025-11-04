-- Fix RLS Policies for Anonymous Booking Submissions
-- Run this in your Supabase SQL Editor

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated reads" ON storage.objects;

-- Recreate storage policies to allow anonymous uploads to payment-receipts bucket
CREATE POLICY "Allow public uploads to payment-receipts" 
ON storage.objects
FOR INSERT 
WITH CHECK (bucket_id = 'payment-receipts');

CREATE POLICY "Allow public reads from payment-receipts" 
ON storage.objects
FOR SELECT 
USING (bucket_id = 'payment-receipts');

-- Update storage bucket to allow public access for file URLs
UPDATE storage.buckets 
SET public = true 
WHERE id = 'payment-receipts';

-- The bookings and payment_proofs tables already have the correct policies:
-- "Allow anyone to create bookings" - allows INSERT with true
-- "Allow anyone to create payment proofs" - allows INSERT with true
-- These should already be working, but let's verify they exist:

-- Verify/recreate payment_proofs insert policy
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'payment_proofs' 
    AND policyname = 'Allow anyone to create payment proofs'
  ) THEN
    CREATE POLICY "Allow anyone to create payment proofs" ON payment_proofs
      FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- Verify/recreate bookings insert policy  
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'bookings' 
    AND policyname = 'Allow anyone to create bookings'
  ) THEN
    CREATE POLICY "Allow anyone to create bookings" ON bookings
      FOR INSERT WITH CHECK (true);
  END IF;
END $$;

-- Verify/recreate bookings update policy for payment proof submission
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'bookings' 
    AND policyname = 'Allow payment proof updates'
  ) THEN
    CREATE POLICY "Allow payment proof updates" ON bookings
      FOR UPDATE USING (true) WITH CHECK (true);
  END IF;
END $$;

-- Verify/recreate payment_proofs update policy for file URL
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'payment_proofs' 
    AND policyname = 'Allow file URL updates'
  ) THEN
    CREATE POLICY "Allow file URL updates" ON payment_proofs
      FOR UPDATE USING (true) WITH CHECK (true);
  END IF;
END $$;
