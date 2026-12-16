# HireHub — Job Search & Recruitment Platform

HireHub is a cross-platform mobile application built with React Native and Expo that connects job seekers with recruiters through a clean, role-based platform.

## User Roles

- **Job Seeker**: Browse/search/filter jobs, view job details, apply with an optional cover letter, save jobs, track application status, manage profile, and upload/replace a PDF resume.
- **Recruiter**: Post new jobs, edit/close/reopen/delete posted jobs, manage company profile, review received applications, view applicant resumes securely, and shortlist/reject candidates.
- **Admin**: View registered users, manage all job listings (`open`/`closed`), and review/resolve reported jobs.

## Tech Stack

- **Mobile**: React Native, Expo, Expo Router, TypeScript
- **Styling**: NativeWind (Tailwind CSS)
- **Backend & Storage**: Supabase (Authentication, PostgreSQL with Row Level Security, Private Storage Bucket for resumes)

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and add your Supabase project credentials:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_SUPABASE_URL="https://your-project-id.supabase.co"
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY="your-supabase-publishable-key"
```

### 3. Configure Supabase Database & Storage

Run the SQL migration file [supabase/migrations/001_hirehub_security_and_policies.sql](supabase/migrations/001_hirehub_security_and_policies.sql) in your Supabase **SQL Editor**. This sets up:
- Required profile columns & `reports` table
- Role-based Row Level Security (RLS) policies and table grants
- Private `resumes` Storage bucket and access policies

### 4. Start the App

```bash
npx expo start
```

Press `i` for iOS Simulator, `a` for Android Emulator, or scan the QR code with Expo Go.

## Validation

```bash
npx tsc --noEmit
```

## License

This project is licensed under the MIT License.
