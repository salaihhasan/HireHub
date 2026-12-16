# HireHub — Database Design

## 1. Database Overview

HireHub uses PostgreSQL through Supabase to store user profiles, companies, job listings, applications, resumes, and recruitment-related information.

The database follows a relational structure with primary keys, foreign keys, constraints, indexes, and Row Level Security.

## 2. Proposed Database Tables

### profiles

Stores common user profile information.

- id (UUID, Primary Key, references auth.users)
- full_name
- role
- phone
- avatar_url
- account_status
- created_at
- updated_at

Roles: job_seeker, recruiter, admin.

### job_seeker_profiles

Stores candidate-specific information.

- user_id (Primary Key, Foreign Key)
- headline
- bio
- skills
- education
- experience_years
- location
- created_at
- updated_at

### companies

Stores company and recruiter information.

- id (UUID, Primary Key)
- recruiter_id (Foreign Key)
- company_name
- description
- website
- industry
- location
- logo_url
- verification_status
- created_at
- updated_at

Verification statuses: pending, verified, rejected.

### jobs

Stores job vacancies published by recruiters.

- id (UUID, Primary Key)
- company_id (Foreign Key)
- title
- description
- requirements
- skills
- location
- employment_type
- work_mode
- salary_min
- salary_max
- currency
- experience_required
- application_deadline
- status
- created_at
- updated_at

Job statuses: draft, published, closed.

### resumes

Stores candidate resume metadata.

- id (UUID, Primary Key)
- user_id (Foreign Key)
- file_name
- storage_path
- file_size
- created_at

Resume files are stored in a private Supabase Storage bucket.

### applications

Stores job applications submitted by candidates.

- id (UUID, Primary Key)
- job_id (Foreign Key)
- applicant_id (Foreign Key)
- resume_id (Foreign Key)
- cover_letter
- status
- applied_at
- updated_at

Application statuses:

- applied
- under_review
- shortlisted
- interview_scheduled
- selected
- rejected
- withdrawn

A unique constraint on job_id and applicant_id will prevent duplicate applications.

### saved_jobs

Stores bookmarked jobs.

- id (UUID, Primary Key)
- user_id (Foreign Key)
- job_id (Foreign Key)
- created_at

A unique constraint on user_id and job_id will prevent duplicate bookmarks.

### interviews

Stores interview schedules.

- id (UUID, Primary Key)
- application_id (Foreign Key)
- scheduled_by (Foreign Key)
- scheduled_at
- interview_mode
- meeting_link
- location
- instructions
- status
- created_at

### application_status_history

Stores application status changes.

- id (UUID, Primary Key)
- application_id (Foreign Key)
- previous_status
- new_status
- changed_by (Foreign Key)
- created_at

### reports

Stores reports submitted against job listings.

- id (UUID, Primary Key)
- reported_by (Foreign Key)
- job_id (Foreign Key)
- reason
- description
- status
- created_at

### notifications (Optional)

Stores in-app notification records.

- id (UUID, Primary Key)
- user_id (Foreign Key)
- title
- message
- type
- is_read
- created_at

## 3. Database Relationships

- One authentication user has one common profile.
- One job seeker has one candidate profile.
- One recruiter can manage company records.
- One company can publish multiple jobs.
- One job can receive multiple applications.
- One job seeker can submit multiple applications.
- One job seeker can upload multiple resumes.
- One application references one submitted resume.
- One application can have multiple interviews.
- One application can have multiple status history records.
- Job seekers and saved jobs have a many-to-many relationship through the saved_jobs table.

## 4. Security and Row Level Security

### Job Seeker

- Can manage their own profile.
- Can manage their own resumes.
- Can read published jobs from verified companies.
- Can submit and view their own applications.
- Can manage their own saved jobs.
- Cannot modify recruiter-controlled application statuses.

### Recruiter

- Can manage their own company records.
- Can manage jobs belonging to their company.
- Can view applications submitted to their jobs.
- Can access resumes associated with authorized applications.
- Can update permitted application statuses.
- Cannot verify their own company.

### Admin

- Can perform authorized moderation operations.
- Can verify or reject recruiter accounts.
- Can manage reported content.
- Can perform authorized account management operations.

Administrative privileges must be assigned through a trusted backend process.

## 5. Database Constraints

- Unique application per candidate and job.
- Unique saved job per user and job.
- Valid role and status values.
- Non-negative salary and experience values.
- Valid salary ranges.
- Required foreign key relationships.
- Resume ownership validation during application submission.
- Valid application status transitions.

## 6. Indexing Strategy

Indexes will be considered for:

- Job status and creation date.
- Company identifiers.
- Applicant identifiers.
- Application job identifiers.
- Application status.
- Frequently used search and filter fields.

Indexes will be selected according to actual query requirements.

## 7. Migration Strategy

Database schema changes will be maintained as SQL migration files inside the supabase/migrations directory.

Migrations will be committed to GitHub without including sensitive credentials.

## 8. Design Status

This is the initial conceptual database design. Data types, constraints, SQL migrations, indexes, and RLS policies will be finalized during Phase 2.