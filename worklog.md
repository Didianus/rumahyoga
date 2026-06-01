---
Task ID: 1
Agent: Main Agent
Task: Add admin authentication to Rumah Yoga admin panel

Work Log:
- Added `Admin` model to Prisma schema with id, name, email, password, role fields
- Updated `.env` with `NEXTAUTH_SECRET` and `NEXTAUTH_URL`
- Installed `bcryptjs` and `@types/bcryptjs` for password hashing
- Created NextAuth API route at `/api/auth/[...nextauth]/route.ts`
- Created custom login API at `/api/auth/login/route.ts` with bcrypt password verification
- Created logout API at `/api/auth/logout/route.ts`
- Created session check API at `/api/auth/session-check/route.ts`
- Created `AuthProvider` component with React Context for client-side auth state management
- Created `AdminLogin` component with elegant dark-themed login form, animated backgrounds, and error handling
- Updated `RumahYogaApp` to integrate AuthProvider and show login screen for unauthenticated admin access
- Updated `AdminDashboard` to include admin user info in sidebar, user avatar dropdown in header, and logout button
- Updated `prisma/seed.ts` to create default admin account (email: admin@rumahyoga.com, password: admin123)
- Ran `db:push` and `db:generate` to sync schema
- Seeded database with admin account
- Verified login API returns correct response with valid credentials
- Verified lint passes with no errors

Stage Summary:
- Admin authentication system is fully implemented
- Default admin account: email=admin@rumahyoga.com, password=admin123
- Login flow: Click Admin button → Login form appears → Enter credentials → Dashboard shown
- Logout flow: Click logout button in sidebar or user dropdown → Returns to website
- Session persistence via localStorage
- Beautiful animated login page with yoga-themed design
