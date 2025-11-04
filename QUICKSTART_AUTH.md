# 🚀 Quick Start: Dashboard Authentication

Your dashboard is now protected with Supabase authentication!

## What Changed

✅ **Dashboard now requires login** - Go to `/login` to access  
✅ **Real-time booking updates** - Dashboard auto-refreshes  
✅ **Secure admin access** - Only authenticated users can view bookings  
✅ **User info display** - Shows logged-in admin email  
✅ **Logout button** - Sign out from dashboard  

## Next Steps (Do This Now!)

### 1. Create Your Admin User in Supabase

**Option 1: Via Supabase Dashboard (Easiest)**

1. Open: https://app.supabase.com/project/pvcnljmceyawemjkviye/auth/users
2. Click **"Add user"** button
3. Enter your email (e.g., `admin@aangelstyles.com`)
4. Click **"Create user"** 
5. Choose **"Auto confirm"** if you want to login immediately
6. Set a password or generate one
7. Save the password securely!

**Option 2: Sign Up Via API**

Run this in your Supabase SQL Editor:
```sql
-- Replace email and password with your actual credentials
SELECT auth.create_user(
  'admin@aangelstyles.com',  -- Your email
  'YourSecurePassword123!',   -- Your password
  'email'
);
```

### 2. Test Login

1. Start dev server: `npm run dev`
2. Visit: http://localhost:8081/dashboard
3. You'll be redirected to `/login`
4. Enter your admin credentials
5. You should see the dashboard!

### 3. Configure Email (Optional)

For password resets and email notifications:
1. Go to: https://app.supabase.com/project/pvcnljmceyawemjkviye/auth/templates
2. Configure your email provider (or use Supabase's default for testing)

## How to Use

### Access Dashboard
- **URL**: http://localhost:8081/dashboard
- **Login**: http://localhost:8081/login
- Sessions persist - you stay logged in after page refresh
- Click "Logout" button to sign out

### Add More Admins
- Go to Supabase Dashboard > Authentication > Users
- Click "Add user" and follow the same process

## Troubleshooting

**Can't login?**
- Check if user exists in Supabase: Authentication > Users
- Verify email and password are correct
- Make sure email is confirmed (auto-confirm when creating user)

**Redirected back to login after signing in?**
- Check browser console for errors
- Clear browser cache and cookies
- Verify `.env.local` has correct Supabase credentials

**Session not persisting?**
- Check browser localStorage has `supabase.auth.token`
- Verify Site URL in Supabase: Settings > API > Site URL

## Files Created

```
src/
├── contexts/
│   └── AuthContext.tsx         # Auth state management
├── components/
│   └── ProtectedRoute.tsx      # Route protection wrapper
└── pages/
    └── Login.tsx               # Login page
```

## For Full Details

- See `AUTH_SETUP.md` for complete authentication guide
- See `SUPABASE_SETUP.md` for Supabase integration details

---

**Ready to go!** 🎉  
Create your admin user and start managing bookings securely.
