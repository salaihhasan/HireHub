# HireHub — System Architecture

## 1. Architecture Overview

HireHub follows a modular, feature-based architecture with separation between the presentation layer, application logic, state management, and backend services.

The application uses React Native with Expo for mobile development and Supabase as its backend platform.

## 2. Architecture Layers

### Presentation Layer

- React Native screens and components.
- NativeWind styling.
- Expo Router navigation.
- Reusable UI components.
- Role-specific layouts.

### Application Layer

- Feature-specific business logic.
- Custom React hooks.
- Form validation.
- Authentication workflows.
- Application status management.

### State Management Layer

- Zustand for shared client-side state.
- TanStack Query for server-side data fetching, caching, and mutations.
- React local state for component-specific interactions.

### Backend Layer

- Supabase Authentication.
- PostgreSQL database.
- Supabase Storage.
- Supabase Realtime.
- Database functions and Edge Functions where required.

### Security Layer

- Row Level Security policies.
- Role-based permissions.
- Secure session persistence.
- Private storage buckets.
- Server-side validation and authorization.

## 3. Proposed Project Structure

```text
HireHub/
├── app/
│   ├── (auth)/
│   ├── (job-seeker)/
│   ├── (recruiter)/
│   ├── (admin)/
│   ├── _layout.tsx
│   └── index.tsx
├── components/
│   ├── ui/
│   └── common/
├── features/
│   ├── auth/
│   ├── jobs/
│   ├── applications/
│   ├── profiles/
│   ├── recruiters/
│   └── admin/
├── hooks/
├── services/
├── stores/
├── lib/
├── constants/
├── types/
├── utils/
├── assets/
├── supabase/
│   └── migrations/
├── tests/
├── docs/
├── .env.example
├── .gitignore
└── README.md
```

The folder structure may evolve during implementation.

## 4. Navigation Architecture

Expo Router will provide file-based navigation.

The application will contain separate navigation groups for:

- Public authentication screens.
- Job seeker screens.
- Recruiter screens.
- Admin screens.

Authenticated users will be directed to their respective navigation groups according to their authorized roles.

Frontend route protection improves navigation security and user experience, but actual data authorization must be enforced by backend policies.

## 5. Authentication Flow

1. User submits registration or login credentials.
2. Supabase Authentication validates the credentials.
3. An authenticated session is established.
4. The application retrieves the user's authorized profile and role.
5. The user is redirected to the appropriate dashboard.
6. Protected database operations are validated through RLS policies.

## 6. State Management Strategy

### React Local State

Used for temporary component-level state, input values, and UI interactions.

### Zustand

Used for shared client-side state such as:

- Job filter preferences.
- Theme preferences.
- Temporary form drafts.
- Shared UI preferences.

### TanStack Query

Used for server-side state such as:

- Job listings.
- User profiles.
- Saved jobs.
- Candidate applications.
- Recruiter dashboards.

Server data should not be unnecessarily duplicated inside Zustand stores.

Supabase Authentication will remain the source of truth for authentication sessions.

## 7. Data Flow

1. User interacts with a screen.
2. The screen invokes a feature hook.
3. The hook calls a service function.
4. The service communicates with Supabase.
5. Supabase validates permissions and performs the operation.
6. TanStack Query updates or invalidates the relevant cache.
7. The interface renders the updated state.

## 8. File Storage

Supabase Storage will be used for:

- Candidate resumes.
- Profile images.
- Company logos.

Resume files will be stored in private buckets. Access will be restricted to authorized candidates and recruiters associated with their applications.

## 9. Real-Time Updates

Supabase Realtime will be used to synchronize important application status changes.

Relevant query caches will be refreshed or updated when authorized database events are received.

## 10. Security Principles

- Never expose service-role credentials in the mobile application.
- Enforce authorization using Row Level Security.
- Prevent users from assigning privileged roles to themselves.
- Validate all important inputs.
- Restrict access to sensitive documents.
- Prevent duplicate job applications using database constraints.
- Enforce valid application status transitions.
- Store environment-specific configuration outside source code.
- Use synthetic candidate data during development.

## 11. Architecture Status

This document represents the initial proposed architecture. Technical decisions will be reviewed and updated throughout development.