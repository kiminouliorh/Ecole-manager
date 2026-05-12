# ÉCOLE MANAGER - Worklog

## Date: 2025-04-28

### Project Summary
Built a comprehensive French-language school management system ("ÉCOLE MANAGER") as a single-page Next.js application with client-side tab navigation.

### What Was Built

#### Database (Prisma + SQLite)
- **8 models**: Classe, Student, Teacher, Subject, Grade, Attendance, Payment, TimetableSlot
- Full schema with proper relations (one-to-many between classes/students, students/grades, etc.)
- Seed script creating realistic demo data:
  - 4 classes (6ème A, 6ème B, 5ème A, 4ème A)
  - 8 subjects with coefficients
  - 8 teachers
  - 24 students with French names spread across classes
  - 1,448 grades across all subjects and trimesters
  - 240 attendance records
  - 117 payments (mix of paid and pending)
  - 66 timetable slots

#### API Routes (10 endpoints)
1. `/api/classes` - CRUD for classes
2. `/api/students` - CRUD with search and class filter
3. `/api/teachers` - CRUD for teachers
4. `/api/subjects` - CRUD for subjects
5. `/api/grades` - CRUD with filters (studentId, subjectId, trimester, classId)
6. `/api/attendance` - GET with filters, POST bulk attendance
7. `/api/payments` - CRUD with filters (studentId, status, paymentType)
8. `/api/timetable` - CRUD with classId/teacherId filters
9. `/api/stats` - Dashboard statistics aggregation
10. `/api/bulletin` - Bulletin generation per student/trimester

#### Frontend Components (6 main sections)
1. **Dashboard** (`dashboard.tsx`): Stats cards, attendance trend line chart, students per class bar chart, payment breakdown bar chart, payment distribution pie chart
2. **Students** (`students.tsx`): Student list with search/filter, add/edit dialogs, profile sheet view, delete confirmation
3. **Grades & Bulletins** (`grades.tsx`): Grade matrix (students × subjects), subject averages, class rankings, bulletin generation dialog with full HTML preview
4. **Attendance** (`attendance.tsx`): Date/class selector, entry mode with status toggles, bulk actions, stats, history view
5. **Payments** (`payments.tsx`): Payment list with multi-filter, add payment dialog, receipt preview, status management
6. **Timetable** (`timetable.tsx`): Weekly grid view, color-coded subjects, add/edit/delete slots, class selector, legend

#### UI/UX
- Emerald/teal color scheme
- Responsive mobile-first design
- Collapsible sidebar with hamburger menu
- Smooth page transitions with Framer Motion
- Toast notifications via Sonner
- Loading skeletons for all sections
- Dialog for desktop, Sheet for mobile profiles

### Technical Stack
- Next.js 16 (App Router)
- TypeScript 5
- Prisma ORM + SQLite
- Tailwind CSS 4
- shadcn/ui components
- Recharts for charts
- Framer Motion for animations
- Sonner for toasts

---

## Date: 2025-05-12

### Multi-Role Application Transformation

#### Overview
Transformed ÉCOLE MANAGER from a single admin portal into a **3-role multi-portal system** with login authentication, role-based access, and role-specific interfaces.

#### New Database Models (3 added)
1. **User** — Login accounts with roles (admin/teacher/parent), linked to Teacher and Student models
2. **Message** — Messaging between users (admin↔parent, teacher↔parent), with types (info/relance/alerte/note) and channels (app/sms/whatsapp)
3. **StudentCheckInOut** — Arrival/departure tracking for students

#### Schema Changes
- Added `parentId` field to `Student` model (FK to User)
- Added `userId` field to `Teacher` model (FK to User)
- Added `children`, `messagesSent`, `messagesReceived`, `checkIns` relations to User model

#### New Seed Data
- **1 admin user** (`admin` / `admin`)
- **4 teacher users** (`j.dupont`, `m.martin`, `p.bernard`, `c.petit` / `prof`)
- **12 parent users** (linked to first 12 students / `parent`)
- **10 sample messages** (payment reminders, information, teacher notes)
- **15 check-in records** for today

#### New API Routes (3 added)
1. `/api/auth` (POST) — User authentication with login/password, returns user with relations
2. `/api/messages` (GET/POST/PUT) — Fetch messages, send messages, mark as read
3. `/api/checkinout` (GET/POST) — Fetch check-in/out records, create new records

#### New Components (6 created)

1. **`src/components/login-screen.tsx`** — Beautiful login page with:
   - ÉCOLE MANAGER branding with gradient background
   - 3 demo account cards (Parent/Enseignant/Admin) with auto-login
   - Manual login form with show/hide password
   - Emerald color scheme with Framer Motion animations

2. **`src/components/parent-app.tsx`** — Complete parent portal with:
   - Sky-themed sidebar with parent info and logout
   - **Tableau de Bord**: Children cards, quick links, recent messages preview
   - **Notes**: Grade viewer with subject averages, weighted average, detail table, bulletin generation
   - **Messages**: Message inbox with read/unread status, type/channel filtering, message detail dialog
   - **Paiements**: Payment history with paid/pending totals
   - **Arrivée / Départ**: Check-in/out records table

3. **`src/components/teacher-app.tsx`** — Teacher portal with:
   - Violet-themed sidebar with teacher subject and logout
   - **Tableau de Bord**: Assigned classes, today's schedule, stats, quick actions
   - **Saisie des Notes**: Grade entry form (class/student/subject/exam/score), recent grades table
   - **Appel (Présences)**: Attendance marking with bulk actions (all present/absent), save

4. **`src/components/admin-app.tsx`** — Enhanced admin portal that:
   - Wraps all existing components (Dashboard, Students, Grades, Attendance, Payments, Timetable)
   - Adds **Messagerie** tab with messaging component
   - Shows user avatar, email, and role badge in sidebar
   - Logout button in sidebar footer

5. **`src/components/messaging.tsx`** — Admin messaging interface with:
   - Message table with sender/recipient, channel badges (App/SMS/WhatsApp), type badges
   - Filter by message type (info/relance/alerte/note)
   - Compose new message dialog (recipient/subject/content/type/channel selection)
   - Message detail dialog
   - Unread count tracking

#### Modified Files

1. **`src/app/page.tsx`** — Complete rewrite as role-based router:
   - Checks localStorage for saved user session
   - Renders LoginScreen when no user
   - Routes to ParentApp/TeacherApp/AdminApp based on user.role
   - AnimatePresence transitions between views
   - Toast notifications for login/logout

2. **`prisma/schema.prisma`** — Added User, Message, StudentCheckInOut models with relations
3. **`prisma/seed.ts`** — Extended with users, messages, and check-in seed data

#### Demo Accounts
| Role | Login | Password |
|------|-------|----------|
| Parent | `parent.martin.0` | `parent` |
| Enseignant | `j.dupont` | `prof` |
| École (Admin) | `admin` | `admin` |

#### Quality
- `bun run lint` passes with 0 errors
- All text in French throughout
- Responsive mobile-first design for all portals
- Consistent use of shadcn/ui components
- Framer Motion animations on all views
- Session persistence via localStorage

---

Task ID: 1
Agent: Main Agent
Task: Fix blank page (page blanche) and change port for ÉCOLE MANAGER

Work Log:
- Diagnosed root cause: `keep-alive.mjs` created a TCP server on port 3000 that accepted connections but NEVER forwarded them to Next.js on port 3001. This caused all API calls to fail (blank page).
- Caddy (port 81) proxies to localhost:3000, which was a dead-end TCP server
- Fixed `keep-alive.mjs` to properly HTTP-proxy from port 3000 → Next.js on port 3001
- Rebuilt Next.js app (`npx next build`)
- Changed dev port from 3000 to 3001 in package.json
- Updated Caddyfile to proxy directly to port 3001
- All 7 API tests pass on port 3001 (HTML page, classes, auth teacher, auth admin, subjects, students, grades)

Stage Summary:
- Bug: Original keep-alive.mjs used `net.createServer()` (TCP) with NO handler → connections accepted but never proxied
- Fix: Rewrote keep-alive.mjs with proper HTTP proxy (`http.createServer` + `http.request` forwarding)
- Port change: Next.js now runs on port 3001 (was 3000), Caddyfile updated
- All APIs verified working: 7/7 tests pass
