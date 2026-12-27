# Radiant Academy

Prompt to Recreate Radiant Academy — School Management System

Build a full-stack School Management System called Radiant Academy using React + Vite + Tailwind CSS + TypeScript with Supabase as the backend (PostgreSQL, Auth, Storage, Edge Functions). Use shadcn/ui for components, TanStack React Query for data fetching, React Router v6 for routing, Recharts for charts, React Hook Form + Zod for forms, Lucide React for icons, and Framer Motion / CSS animations for transitions.

Design System
Dark/light mode toggled via class-based switching (next-themes).
Font families: "Inter" (sans), "Playfair Display" (display/headings).
Color palette: HSL-based CSS custom properties — primary (deep blue/indigo), secondary, muted, accent, destructive, success, warning, info — all defined as semantic tokens in index.css and referenced via tailwind.config.ts.
Card style: Rounded-xl, subtle borders, hover lift with shadow (card-hover utility).
Animations: fadeIn, slideUp, slideDown, scaleIn keyframes with stagger delay classes.
Navigation: Pill-style nav with backdrop blur.
Public Pages
Landing Page (/):

Dynamic hero section from landing_sections table (featured section becomes hero with image, title, content, CTA button).
Floating decorative images from floating_images table.
Course grid with category filter tabs and search bar. Courses fetched from courses table.
"Messages from Our Team" section — cards with large centered author avatar (uploaded image, not URL), name, role, pronouns, title, and content from admin_messages table.
Welcome title/subtitle from site_settings table.
Dynamic Header: Logo + site name from site_settings, nav links from nav_links table, dark mode toggle, "Register as Student" and "Login" CTAs. Shows dashboard link + sign out when authenticated.

Dynamic Footer: Sections and links from footer_sections and footer_links tables. Social icons from social_links table (Facebook, Instagram, LinkedIn, YouTube).

About Page (/about): Static content page.

Contact Page (/contact): Contact form.

Course Details (/courses/:id): Individual course page with images, description, instructors.

Static Pages (/pages/:slug): CMS-driven pages from static_pages table.

Authentication
Supabase Auth with email/password signup and login.
hCaptcha integration (sitekey: 9550281c-9a68-4e02-b2ca-b40a6d84476a) on both login and register forms — captcha token passed to Supabase, required before submission.
Two login methods: Email+password tab, Student ID+password tab (Student ID resolved to email via get_email_by_student_id RPC function).
Registration: Collects full name, email, password. On signup, a DB trigger auto-generates a student ID (format: RA-YYYY-NNNNN), creates a profile, and assigns the "student" role.
Role-based access: user_roles table with app_role enum (admin, moderator, user/student, teacher, staff). has_role() security definer function for RLS policies.
Protected routes: <ProtectedRoute> component checks auth; admin routes additionally check isAdmin.
Admin invitations: Admins can invite new admins via admin_invitations table.
Student Portal (/student/*)
Layout: Sidebar nav (desktop) / horizontal nav (mobile) with links to Dashboard, Fees, Results, Materials, Notices, Edit Profile.
Dashboard: Welcome card with student name + ID, summary cards for due fees (BDT ৳), exam results count, active notices count.
Fees (/student/fees): Fee table (due/paid/overdue) with BDT formatting from tuition_fees and payment_history tables.
Results (/student/results): Exam results by type (weekly/midterm/half-yearly/yearly) with grades from exam_results table, performance charts via Recharts.
Materials (/student/materials): Study materials by course — PDFs, notes, videos, Google Drive links from study_materials table.
Notices (/student/notices): Active notices with downloadable attachments from notices table.
Edit Profile (/student/edit-profile): Update name, phone, avatar (with image cropper using react-cropper — supports rectangle + square crops), change password. Avatar stored in Supabase Storage.
Admin Dashboard (/admin/*)
Layout: Sidebar with grouped navigation (Overview, Content, People, Academic, Finance, Advanced, Settings). Mobile-responsive header.
Content Management:

Landing Manager: CRUD for landing_sections — title, image URL, content, button text/path, featured toggle, sort order.
Nav Links Editor: CRUD for nav_links — label, path, sort order, visibility.
Footer Editor: CRUD for footer_sections and footer_links.
Social Links Editor: CRUD for social_links — platform (enum), URL, visibility.
Site Settings: Edit site name, logo URL, welcome title/subtitle in site_settings.
Floating Images Manager: Manage decorative floating images.
Static Pages Manager: CRUD for CMS pages.
Admin Messages Manager: CRUD for team messages with drag-and-drop image upload to admin-messages storage bucket. Fields: author name, role, pronouns, title, content, image, published status, sort order.
People:

Students: Student list with profiles, parent contacts, search/filter from profiles and parent_contacts tables.
Teachers: Teacher profiles, subject assignments from teachers table.
Users/Roles: Role management via user_roles.
Invitations: Admin invitation management.
Academic:

Courses: Course + batch management with image gallery (multi-image upload to course-images bucket), instructor assignment. Tables: courses, batches, course_categories, course_images, course_instructors.
Results: Exam grade entry from exam_results.
Timetable: Weekly calendar per batch from timetable_entries.
Attendance: Daily attendance logging from attendance table.
Notices: Notice board with file uploads.
Finance:

Fees: Fee assignment and payment tracking in BDT from tuition_fees.
Expenses: Expense tracker from expenses table.
Inventory: Item tracking from inventory table.
Advanced:

CRM: Enquiry form (public-facing), lead tracking pipeline from enquiries table.
Communication: In-app messaging via messages table, feedback from feedback table.
Database Schema (Supabase/PostgreSQL)
Core tables: site_settings, nav_links, landing_sections, footer_sections, footer_links, social_links, static_pages, floating_images, admin_messages.

Auth tables: profiles (linked to auth.users), user_roles (with app_role enum: admin/moderator/user/student/teacher/staff), admin_invitations.

Academic tables: courses, course_categories, course_images, course_instructors, batches, enrollments, exam_results, study_materials, notices, timetable_entries, attendance.

People tables: teachers, parent_contacts.

Finance tables: tuition_fees, payment_history, expenses, inventory.

Advanced tables: enquiries, messages, feedback, audit_logs.

Storage buckets: admin-messages (public, for author images), course-images (for course gallery), avatars (for profile pictures), materials (for study materials), notices (for notice attachments).

RLS: All tables have Row-Level Security. Admin operations gated by has_role(auth.uid(), 'admin') security definer function. Students can only read their own data.

Key functions: get_email_by_student_id(text) — resolves student ID to email for login. has_role(uuid, app_role) — security definer for RLS.

Key triggers: On auth signup → auto-generate student ID (RA-YYYY-NNNNN), insert profile + student role.

Tech Stack Summary
Frontend: React 18, Vite, TypeScript, Tailwind CSS 3, shadcn/ui (Radix), React Router 6, TanStack Query 5, React Hook Form, Zod, Recharts, Lucide React, react-cropper, @hcaptcha/react-hcaptcha, next-themes, sonner (toasts)
Backend: Supabase (PostgreSQL + Auth + Storage + Edge Functions + Realtime)
Currency: BDT (৳) throughout
Deployment: Lovable Cloud / Supabase hosted

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://radiantacademybd.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/7c048b16-44bb-4b1a-b943-38b248b27e15).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
