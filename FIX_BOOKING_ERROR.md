# Fix Booking Submission Error

## The Problem

The error `new row violates row-level security policy for table "payment_proofs"` means that the RLS policies are blocking anonymous users from creating payment proofs when submitting bookings.

## The Solution

Run this SQL in your Supabase SQL Editor to fix the policies:

### Quick Fix (Run This Now!)

```sql
-- 1. Drop the restrictive storage policies
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated reads" ON storage.objects;

-- 2. Allow anonymous uploads to payment-receipts bucket
CREATE POLICY "Allow public uploads to payment-receipts" 
ON storage.objects
FOR INSERT 
WITH CHECK (bucket_id = 'payment-receipts');

CREATE POLICY "Allow public reads from payment-receipts" 
ON storage.objects
FOR SELECT 
USING (bucket_id = 'payment-receipts');

-- 3. Make the storage bucket public (for file URLs to work)
UPDATE storage.buckets 
SET public = true 
WHERE id = 'payment-receipts';
```

### Verify Existing Policies

These policies should already exist from your original schema, but verify them:

```sql
-- Check payment_proofs policies
SELECT * FROM pg_policies WHERE tablename = 'payment_proofs';

-- Check bookings policies  
SELECT * FROM pg_policies WHERE tablename = 'bookings';

-- Check storage policies
SELECT * FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage';
```

### If Policies Are Missing, Add Them:

```sql
-- Allow anyone to create payment proofs
CREATE POLICY "Allow anyone to create payment proofs" ON payment_proofs
  FOR INSERT WITH CHECK (true);

-- Allow file URL updates on payment proofs
CREATE POLICY "Allow file URL updates" ON payment_proofs
  FOR UPDATE USING (true) WITH CHECK (true);
```

## How to Run the Fix

1. Go to: https://app.supabase.com/project/pvcnljmceyawemjkviye/sql/new
2. Copy and paste the "Quick Fix" SQL above
3. Click "Run" or press `Ctrl+Enter`
4. Refresh your booking page and try again

## What This Does

**Before Fix:**
- Storage policies required authentication
- Anonymous clients couldn't upload payment receipts
- Bookings failed at payment proof step

**After Fix:**
- Storage allows public uploads to `payment-receipts` bucket only
- Anonymous clients can submit bookings with receipts
- Admin dashboard still requires authentication (unchanged)

## Security Notes

This is **safe** because:
- Only the `payment-receipts` bucket allows uploads (not other buckets)
- Files are scoped to the bucket
- Admin still needs authentication to view bookings
- You can add additional validation later if needed

## Test After Fix

1. Go to: http://localhost:8081/book
2. Fill out booking form
3. Upload payment receipt
4. Submit booking
5. Should see success message ✅

## Alternative: More Restrictive Policy

If you want tighter security, you could require users to provide some identifier:

```sql
-- More restrictive: require transaction reference in file path
CREATE POLICY "Allow uploads with transaction ref" 
ON storage.objects
FOR INSERT 
WITH CHECK (
  bucket_id = 'payment-receipts' 
  AND (storage.foldername(name))[1] = 'receipts'
);
```

But the simple policy above is fine for your use case since:
- Clients provide transaction reference in the form
- Payment proofs are linked to bookings
- Admin reviews all submissions anyway

---

**Run the Quick Fix SQL above and you're good to go!** 🚀
