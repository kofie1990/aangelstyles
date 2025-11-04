# Quick Deploy: Email Function

The email function needs to be deployed to Supabase. Here are **two easy methods**:

## Method 1: Deploy via Supabase Dashboard (Easiest!)

### Step 1: Get Resend API Key
1. Go to https://resend.com and sign up
2. Click **API Keys** → **Create API Key**
3. Copy the key (starts with `re_...`)

### Step 2: Deploy Function via Dashboard

1. Go to: https://app.supabase.com/project/pvcnljmceyawemjkviye/functions

2. Click **"Create a new function"**

3. Enter details:
   - **Name**: `send-email`
   - **Click "Create function"**

4. You'll see a code editor. **Delete all the default code** and paste the entire contents of:
   ```
   supabase/functions/send-email/index.ts
   ```

5. Click **"Deploy"** button (top right)

6. Wait for deployment to complete

### Step 3: Set API Key as Secret

1. Still in the Functions page, click on **"send-email"** function

2. Go to **"Secrets"** tab

3. Click **"Add new secret"**
   - **Name**: `RESEND_API_KEY`
   - **Value**: Your Resend API key from Step 1

4. Click **"Save"**

### Step 4: Test It!

Make a test booking on your site. You should receive an email!

If it doesn't work, check the **Logs** tab in the function dashboard.

---

## Method 2: Deploy via CLI (Alternative)

If you prefer command line:

### 1. Install Supabase CLI

**On Linux/Ubuntu:**
```bash
# Install via script
curl -fsSL https://github.com/supabase/cli/releases/latest/download/install.sh | sh
```

**Or download binary directly:**
```bash
# Download
wget https://github.com/supabase/cli/releases/latest/download/supabase_linux_amd64.tar.gz

# Extract
tar -xzf supabase_linux_amd64.tar.gz

# Move to PATH
sudo mv supabase /usr/local/bin/
```

### 2. Login and Deploy

```bash
# Login
supabase login

# Link project
supabase link --project-ref pvcnljmceyawemjkviye

# Deploy function
supabase functions deploy send-email

# Set secret
supabase secrets set RESEND_API_KEY=your_resend_api_key_here
```

---

## Verify Deployment

### Check if function exists:
Go to: https://app.supabase.com/project/pvcnljmceyawemjkviye/functions

You should see **"send-email"** listed.

### Test the function:

1. Go to the function page
2. Click **"Invoke"** button
3. Paste this test payload:
```json
{
  "type": "booking_submitted",
  "payload": {
    "to": "your-email@example.com",
    "clientName": "Test User",
    "serviceName": "Test Service",
    "date": "2025-11-20",
    "time": "12:00 PM",
    "bookingId": "test-123"
  }
}
```
4. Click **"Send"**
5. Check your email!

---

## Troubleshooting

### "Function not found" error
- Make sure you deployed the function (check Functions page)
- Function name must be exactly `send-email`

### "RESEND_API_KEY is not set" error
- Go to Function → Secrets tab
- Add `RESEND_API_KEY` with your Resend API key

### Emails not arriving
- Check spam folder
- Verify Resend API key is correct
- Check function logs for errors
- For production, verify your domain in Resend

### "Edge Function returned non-2xx status" error
This means the function either:
1. Doesn't exist yet (deploy it!)
2. Has an error (check Logs tab)
3. Missing RESEND_API_KEY secret

---

## Quick Links

- **Deploy Function**: https://app.supabase.com/project/pvcnljmceyawemjkviye/functions
- **Function Logs**: https://app.supabase.com/project/pvcnljmceyawemjkviye/functions/send-email/logs
- **Get Resend API Key**: https://resend.com/api-keys
- **Supabase CLI Install**: https://github.com/supabase/cli#install

---

**The Dashboard method (Method 1) is the easiest - takes about 5 minutes!** ✨
