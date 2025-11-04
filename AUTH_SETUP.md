# Supabase Authentication Setup Guide

Your dashboard is now protected with Supabase authentication! 🔐

## What's Been Added

### 1. **Authentication Components** ✅
- `AuthContext` - Manages authentication state globally
- `ProtectedRoute` - Wrapper component that protects routes
- `Login` page - Admin login interface at `/login`
- Dashboard updated with logout button and user info display

### 2. **Protected Routes** ✅
- `/dashboard` - Now requires authentication
- `/admin` - Now requires authentication (if you have this page)
- All other routes remain public

## Setting Up Authentication in Supabase

### Step 1: Enable Email Authentication

1. Go to your Supabase Dashboard: https://app.supabase.com
2. Select your project: `angel-styles`
3. Navigate to **Authentication** > **Providers**
4. Ensure **Email** provider is enabled
5. Configure email settings (or use Supabase's default for testing)

### Step 2: Create Admin User

You have two options to create an admin user:

#### Option A: Via Supabase Dashboard (Recommended)

1. Go to **Authentication** > **Users**
2. Click **"Add user"** or **"Invite user"**
3. Enter admin email (e.g., `admin@aangelstyles.com`)
4. Choose **"Send Magic Link"** or **"Create user with password"**
5. If using password, set a secure password
6. User will receive a confirmation email (if email is configured)

#### Option B: Via SQL (Manual Signup)

Run this in your Supabase SQL Editor:

```sql
-- This will create a user that needs to verify their email
-- Replace with your actual admin email
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  recovery_sent_at,
  last_sign_in_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
) VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@aangelstyles.com', -- Change this
  crypt('your-secure-password', gen_salt('bf')), -- Change this password
  NOW(),
  NOW(),
  NOW(),
  '{"provider":"email","providers":["email"]}',
  '{}',
  NOW(),
  NOW(),
  '',
  '',
  '',
  ''
);
```

**Note**: This creates a user with a verified email. For better security, use the dashboard method.

### Step 3: Test Authentication

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Try to access `/dashboard` - you should be redirected to `/login`

3. Login with your admin credentials:
   - Email: `admin@aangelstyles.com` (or whatever you set)
   - Password: Your secure password

4. After successful login, you should be redirected to the dashboard

5. Click the **Logout** button to sign out

## Configuration Options

### Email Templates (Optional)

Customize the email templates in Supabase:
1. Go to **Authentication** > **Email Templates**
2. Edit templates for:
   - Confirm signup
   - Magic Link
   - Change Email Address
   - Reset Password

### Site URL Configuration

Set your site URL for redirects:
1. Go to **Authentication** > **URL Configuration**
2. Set **Site URL**: `http://localhost:8081` (for dev) or your production URL
3. Add **Redirect URLs** if needed

### Password Requirements

Configure password policies:
1. Go to **Authentication** > **Policies**
2. Set minimum password length (default: 6)
3. Enable/disable password strength requirements

## Security Best Practices

### 1. Strong Passwords
- Minimum 12 characters
- Mix of uppercase, lowercase, numbers, and symbols
- Use a password manager

### 2. Row Level Security (RLS)
Your database already has RLS enabled. To make it more secure for admin actions:

```sql
-- Example: Restrict booking updates to authenticated users only
CREATE POLICY "Only authenticated users can update bookings"
ON bookings
FOR UPDATE
USING (auth.role() = 'authenticated');

-- Example: Restrict admin notifications to authenticated users
CREATE POLICY "Only authenticated users can read notifications"
ON admin_notifications
FOR SELECT
USING (auth.role() = 'authenticated');
```

### 3. Environment Variables
- Never commit `.env.local` to version control
- Use different credentials for production
- Keep your `SUPABASE_ANON_KEY` secret

## How It Works

### Authentication Flow

1. **User visits protected route** → Redirected to `/login`
2. **User enters credentials** → Supabase validates
3. **Successful login** → Session stored, redirected to dashboard
4. **Session persists** → User stays logged in across page refreshes
5. **User clicks logout** → Session cleared, redirected to login

### AuthContext

The `AuthContext` provides:
- `user` - Current user object (null if logged out)
- `session` - Current session object
- `loading` - Loading state during auth checks
- `signIn(email, password)` - Login function
- `signOut()` - Logout function

### Using Auth in Components

```tsx
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user, signOut } = useAuth();
  
  return (
    <div>
      <p>Logged in as: {user?.email}</p>
      <button onClick={signOut}>Logout</button>
    </div>
  );
}
```

## Troubleshooting

### "Invalid login credentials"
- Verify email and password are correct
- Check if user exists in Supabase Dashboard > Authentication > Users
- Ensure email is confirmed (check `email_confirmed_at` column)

### Redirected to login immediately after login
- Check browser console for errors
- Verify Supabase credentials in `.env.local`
- Clear browser cache/cookies and try again

### Session not persisting
- Check browser storage (localStorage should have Supabase session)
- Verify Site URL in Supabase settings matches your app URL
- Check if browser is blocking third-party cookies

### Can't create user
- Verify email provider is enabled in Supabase
- Check if email is already registered
- Review Supabase logs for errors

## Adding More Admin Users

To add additional admin users:

1. **Via Dashboard**: Authentication > Users > Add user
2. **Via Invite**: Send invite email, user creates account
3. **Via API**: Use Supabase admin API (for programmatic user creation)

## Next Steps

### Optional Enhancements:

1. **Role-Based Access Control (RBAC)**
   - Add `role` field to user metadata
   - Create separate dashboards for different admin levels

2. **Magic Link Authentication**
   - Passwordless login via email
   - Better UX for admins

3. **Two-Factor Authentication (2FA)**
   - Add extra security layer
   - Available in Supabase Pro plan

4. **Password Reset Flow**
   - Add "Forgot Password" link on login page
   - Implement password reset page

5. **Session Management**
   - Show active sessions
   - Ability to revoke sessions

## Testing Credentials

For testing purposes, create a test admin user:
- Email: `test@aangelstyles.com`
- Password: `Test123!@#` (Change this in production!)

## Production Checklist

Before deploying to production:

- [ ] Create production admin user with strong password
- [ ] Remove/disable test users
- [ ] Configure email provider (SendGrid, AWS SES, etc.)
- [ ] Set production Site URL in Supabase
- [ ] Enable email verification requirement
- [ ] Review and tighten RLS policies
- [ ] Set up proper logging and monitoring
- [ ] Configure CORS settings
- [ ] Test authentication flow thoroughly

---

**Status**: ✅ Authentication Enabled  
**Login URL**: `/login`  
**Protected Routes**: `/dashboard`, `/admin`  
**Last Updated**: 2025-11-01
