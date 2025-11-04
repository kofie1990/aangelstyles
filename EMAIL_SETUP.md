# Email Notifications Setup Guide

Your booking system now sends automatic emails to clients! 📧

## What Emails Are Sent

### 1. **Booking Submitted** 📩
- **When**: Client submits booking with payment proof
- **To**: Client email
- **Content**: Confirmation of submission, booking details, what happens next
- **Subject**: `Booking Confirmation - [Service Name]`

### 2. **Booking Confirmed** ✅
- **When**: Admin clicks "Confirm Booking" button in dashboard
- **To**: Client email  
- **Content**: Payment approved, appointment confirmed, preparation reminders
- **Subject**: `✅ Booking Confirmed - [Service Name]`

### 3. **Appointment Reminder** ⏰
- **When**: Admin clicks "Remind" button in dashboard
- **To**: Client email
- **Content**: Reminder about upcoming appointment, preparation checklist
- **Subject**: `⏰ Appointment Reminder - [Service Name] Tomorrow!`

## Setup Instructions

### Step 1: Get Resend API Key

1. Go to [resend.com](https://resend.com) and sign up
2. Verify your email
3. Go to **API Keys** in the dashboard
4. Click **Create API Key**
5. Give it a name (e.g., "Aangelstyles Production")
6. Copy the API key (starts with `re_...`)

### Step 2: Deploy Supabase Edge Function

Using Supabase CLI:

```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref pvcnljmceyawemjkviye

# Deploy the function
supabase functions deploy send-email

# Set the Resend API key as a secret
supabase secrets set RESEND_API_KEY=your_resend_api_key_here
```

### Step 3: Verify Domain (Important!)

For production emails to work properly:

1. Go to Resend Dashboard > **Domains**
2. Click **Add Domain**
3. Enter your domain: `aangelstyles.com`
4. Add the DNS records they provide to your domain registrar
5. Wait for verification (usually takes a few minutes)

**Before domain verification:**
- Emails will be sent from `bookings@aangelstyles.com` but may go to spam
- You can only send to verified email addresses

**After domain verification:**
- Emails can be sent to anyone
- Better deliverability
- Professional sender address

### Step 4: Configure From Address

In `supabase/functions/send-email/index.ts`, the from address is:
```typescript
from: 'Aangelstyles <bookings@aangelstyles.com>'
```

You can change this to:
- `noreply@aangelstyles.com`
- `hello@aangelstyles.com`
- Any address on your verified domain

### Step 5: Test the Setup

1. Make a test booking on your site
2. Check your email inbox
3. You should receive a "Booking Submitted" email

If you don't receive it:
- Check spam folder
- Verify Resend API key is set correctly
- Check Supabase Functions logs: https://app.supabase.com/project/pvcnljmceyawemjkviye/functions/send-email/logs

## Alternative: Using Supabase CLI Locally

To test the function locally before deploying:

```bash
# Start Supabase locally
supabase start

# Set your Resend API key locally
export RESEND_API_KEY=your_key_here

# Serve the function locally
supabase functions serve send-email

# In another terminal, test it
curl -X POST http://localhost:54321/functions/v1/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "type": "booking_submitted",
    "payload": {
      "to": "test@example.com",
      "clientName": "Test User",
      "serviceName": "Test Service",
      "date": "2025-11-20",
      "time": "12:00 PM",
      "bookingId": "test-123"
    }
  }'
```

## Email Templates

The Edge Function includes three beautiful HTML email templates:

### Features:
- ✅ Responsive design (looks great on mobile & desktop)
- ✅ Branded with Aangelstyles colors and fonts
- ✅ Clear booking details in cards
- ✅ Important reminders highlighted
- ✅ Call-to-action buttons
- ✅ Professional formatting

### Customizing Templates

To modify the templates, edit `supabase/functions/send-email/index.ts`:

```typescript
// Change colors
const headerStyle = `
  background: linear-gradient(135deg, #C4A484 0%, #B8956A 100%);
  // Change to your brand colors
`

// Change wording
case 'booking_submitted':
  return {
    subject: `Your Custom Subject`,
    html: `Your custom HTML...`
  }
```

## Cost Estimates

Resend pricing (as of 2024):
- **Free tier**: 100 emails/day, 3,000/month
- **Pro**: $20/month for 50,000 emails/month
- Additional: $1 per 1,000 emails

For a small business:
- ~10 bookings/day = 30 emails/day (submitted + confirmed + reminder)
- ~900 emails/month
- **Free tier is sufficient!**

## Troubleshooting

### Emails not sending

1. **Check Supabase Function Logs**
   ```
   https://app.supabase.com/project/pvcnljmceyawemjkviye/functions/send-email/logs
   ```

2. **Verify API Key**
   ```bash
   supabase secrets list
   ```
   Should show `RESEND_API_KEY`

3. **Test Resend Directly**
   ```bash
   curl -X POST 'https://api.resend.com/emails' \
     -H 'Authorization: Bearer YOUR_API_KEY' \
     -H 'Content-Type: application/json' \
     -d '{
       "from": "test@resend.dev",
       "to": "your-email@example.com",
       "subject": "Test",
       "html": "<p>Test email</p>"
     }'
   ```

### Emails going to spam

1. **Verify your domain** (most important!)
2. Add SPF, DKIM, and DMARC records (Resend provides these)
3. Warm up your sending domain gradually
4. Ask recipients to whitelist your address

### Function deployment fails

```bash
# Check you're logged in
supabase status

# Re-link project
supabase link --project-ref pvcnljmceyawemjkviye

# Try deploying again
supabase functions deploy send-email --no-verify-jwt
```

## Production Checklist

Before going live:

- [ ] Domain verified in Resend
- [ ] DNS records (SPF, DKIM, DMARC) added
- [ ] Edge function deployed to Supabase
- [ ] RESEND_API_KEY secret set
- [ ] Test all three email types
- [ ] Check spam folder handling
- [ ] Update email copy/wording if needed
- [ ] Set up monitoring/alerts for failed emails

## Future Enhancements

### 1. Email Analytics
Track opens, clicks, and bounces via Resend dashboard

### 2. Email Preferences
Let clients choose notification preferences

### 3. Scheduled Reminders
Use Supabase Edge Functions + pg_cron to auto-send reminders 24hrs before appointments

### 4. SMS Integration
Add Twilio for SMS notifications (more reliable for time-sensitive reminders)

### 5. Calendar Invites
Attach .ics files to confirmation emails for easy calendar adds

## Files Created

```
src/
├── lib/
│   └── email.ts                    # Email service wrapper
└── supabase/
    └── functions/
        └── send-email/
            └── index.ts            # Edge Function with email templates
```

## Support

If you need help:
- [Resend Documentation](https://resend.com/docs)
- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- Check Supabase logs for errors
- Test locally first before deploying

---

**Status**: ✅ Code Complete - Needs Deployment  
**Next Step**: Deploy Edge Function & Set Resend API Key  
**Last Updated**: 2025-11-01
