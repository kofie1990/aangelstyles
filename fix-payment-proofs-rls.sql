-- Complete Fix for payment_proofs RLS Policy
-- Run this in your Supabase SQL Editor

-- First, let's check what policies exist
SELECT schemaname, tablename, policyname, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'payment_proofs';

-- Drop ALL existing policies on payment_proofs
DROP POLICY IF EXISTS "Allow anyone to create payment proofs" ON payment_proofs;
DROP POLICY IF EXISTS "Allow file URL updates" ON payment_proofs;
DROP POLICY IF EXISTS "Enable insert for anon users" ON payment_proofs;
DROP POLICY IF EXISTS "Enable read for authenticated users" ON payment_proofs;

-- Create a simple policy that allows anyone to insert
CREATE POLICY "Allow public insert on payment_proofs"
ON payment_proofs
FOR INSERT
TO public
WITH CHECK (true);

-- Allow anyone to update payment_proofs (for file URL updates after upload)
CREATE POLICY "Allow public update on payment_proofs"
ON payment_proofs
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- Allow authenticated users (admins) to read payment_proofs
CREATE POLICY "Allow authenticated read on payment_proofs"
ON payment_proofs
FOR SELECT
TO authenticated
USING (true);

-- Verify the policies were created
SELECT schemaname, tablename, policyname, cmd, roles, qual, with_check
FROM pg_policies 
WHERE tablename = 'payment_proofs';
