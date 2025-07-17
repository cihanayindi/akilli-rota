# Authentication Implementation Plan - Option 1 (Simple Business Login)

## Overview
Add a simple, secure authentication system for single business use. One account per business with email/password authentication using NextAuth.js.

## 🎯 Goals
- Secure all customer data and routes behind authentication
- Simple email/password login system
- Session management with NextAuth.js
- Minimal disruption to existing codebase

## 📋 Implementation Steps

### Phase 1: Foundation Setup (30 minutes)

#### 1.1 Install Dependencies
```bash
npm install next-auth bcryptjs
npm install --save-dev @types/bcryptjs
```

#### 1.2 Environment Variables
Add to `.env.local`:
```env
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
# For production: NEXTAUTH_URL="https://your-domain.com"
```

### Phase 2: Database Schema (15 minutes)

#### 2.1 Update Prisma Schema
Add to `prisma/schema.prisma`:
```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  passwordHash  String    @map("password_hash")
  businessName  String?   @map("business_name")
  name          String?
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  @@map("users")
}
```

#### 2.2 Run Migration
```bash
npx prisma db push
```

### Phase 3: NextAuth Configuration (20 minutes)

#### 3.1 Create Auth API Route
`src/app/api/auth/[...nextauth]/route.ts`
- Configure NextAuth with credentials provider
- Hash password comparison
- Session configuration

#### 3.2 Create Auth Configuration
`src/lib/auth.ts`
- NextAuth options
- JWT configuration
- User session type definitions

### Phase 4: Authentication Pages (45 minutes)

#### 4.1 Login Page
`src/app/auth/login/page.tsx`
- Email/password form
- Form validation with react-hook-form + zod
- Login error handling
- Redirect after successful login

#### 4.2 Register Page  
`src/app/auth/register/page.tsx`
- Business registration form
- Password hashing
- Email validation
- Auto-login after registration

#### 4.3 Auth Components
`src/components/auth/`
- `LoginForm.tsx` - Reusable login form
- `AuthGuard.tsx` - Protected route wrapper

### Phase 5: Route Protection (30 minutes)

#### 5.1 API Route Protection
`src/middleware.ts`
- Protect all `/api/*` routes except auth
- Verify JWT tokens
- Return 401 for unauthorized requests

#### 5.2 Page Protection  
Update existing pages:
- Wrap main layout with session provider
- Add AuthGuard to protected pages
- Redirect to login if not authenticated

### Phase 6: UI Updates (25 minutes)

#### 6.1 Navigation Updates
Update `src/components/layout/Navigation.tsx`:
- Show login/logout buttons
- Display user email when logged in
- Hide navigation items when not authenticated

#### 6.2 Landing Page
Update `src/app/page.tsx`:
- Show login prompt for unauthenticated users
- Redirect authenticated users to dashboard

### Phase 7: Validation & API Updates (20 minutes)

#### 7.1 User Registration API
`src/app/api/auth/register/route.ts`
- Email validation
- Password hashing
- Duplicate email checking

#### 7.2 Session Validation
Add session checks to existing API routes:
- `src/app/api/customers/route.ts`
- `src/app/api/routes/route.ts`

## 🛠️ Technical Implementation Details

### Authentication Flow
```
1. User visits app → Check session
2. No session → Redirect to /auth/login
3. Login success → Create session + redirect to dashboard
4. All API calls → Verify session middleware
5. Logout → Clear session + redirect to login
```

### Database Changes
- **Minimal impact**: Only adds `users` table
- **No data migration**: Existing customers/routes unchanged
- **Future-proof**: Ready for multi-user expansion

### Security Features
- **Password hashing**: bcryptjs with salt rounds
- **Session management**: JWT with HttpOnly cookies
- **CSRF protection**: Built-in NextAuth protection
- **XSS protection**: Secure cookie configuration

## 📁 New Files to Create

```
src/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth]/
│   │   │   │   └── route.ts
│   │   │   └── register/
│   │   │       └── route.ts
│   │   └── (existing files updated)
│   ├── auth/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   └── (existing files updated)
├── components/
│   ├── auth/
│   │   ├── AuthGuard.tsx
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   └── (existing files updated)
├── lib/
│   ├── auth.ts
│   └── validations/
│       └── auth.ts
├── middleware.ts
└── types/
    └── auth.ts
```

## 🔒 Security Considerations

### Production Ready Features
- **Environment secrets**: Secure NEXTAUTH_SECRET
- **HTTPS only**: Secure cookie settings
- **Password requirements**: Minimum 8 characters, complexity
- **Rate limiting**: Consider adding for login attempts
- **Email verification**: Optional for future enhancement

### Session Configuration
```typescript
session: {
  strategy: "jwt",
  maxAge: 30 * 24 * 60 * 60, // 30 days
}
```

## ⚡ Quick Implementation Checklist

- [ ] Install next-auth and bcryptjs
- [ ] Add environment variables
- [ ] Update Prisma schema + migrate
- [ ] Create NextAuth configuration
- [ ] Build login/register pages
- [ ] Add middleware protection
- [ ] Update navigation UI
- [ ] Test complete flow

## 🎯 Success Criteria

### Functional Requirements
- ✅ User can register with email/password
- ✅ User can login/logout
- ✅ All customer data protected behind auth
- ✅ Session persists across browser refreshes
- ✅ Secure password handling

### Performance Requirements  
- ✅ Login response < 1 second
- ✅ Session check < 100ms
- ✅ No impact on existing app performance
- ✅ Works offline (cached session)

## 🚀 Estimated Timeline

**Total time: ~3 hours**
- Setup & dependencies: 30 min
- Database updates: 15 min  
- NextAuth config: 20 min
- Auth pages: 45 min
- Route protection: 30 min
- UI updates: 25 min
- Testing & validation: 20 min

This plan provides a production-ready authentication system with minimal disruption to your existing codebase. Ready to start implementing?