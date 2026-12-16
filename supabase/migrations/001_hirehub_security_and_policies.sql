-- ============================================================================
-- HireHub Security, Schema Alignment & RLS Policies Migration
-- Safe to run multiple times (idempotent & non-destructive).
-- ============================================================================

-- 1. Ensure expected profile columns exist
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS full_name TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'job_seeker',
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS headline TEXT,
  ADD COLUMN IF NOT EXISTS location TEXT,
  ADD COLUMN IF NOT EXISTS resume_path TEXT,
  ADD COLUMN IF NOT EXISTS company_name TEXT,
  ADD COLUMN IF NOT EXISTS company_website TEXT,
  ADD COLUMN IF NOT EXISTS company_description TEXT,
  ADD COLUMN IF NOT EXISTS company_location TEXT;

-- 2. Reports table for Admin moderation
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  reported_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Unique constraints to prevent duplicate applications & saved jobs
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'applications_job_applicant_unique'
  ) THEN
    ALTER TABLE public.applications
      ADD CONSTRAINT applications_job_applicant_unique UNIQUE (job_id, applicant_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'saved_jobs_user_job_unique'
  ) THEN
    ALTER TABLE public.saved_jobs
      ADD CONSTRAINT saved_jobs_user_job_unique UNIQUE (user_id, job_id);
  END IF;
END $$;

-- 4. Security-definer helpers to avoid RLS recursion across tables
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_recruiter()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'recruiter'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_applicant_of_recruiter(target_profile_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.applications a
    JOIN public.jobs j ON j.id = a.job_id
    WHERE a.applicant_id = target_profile_id
      AND j.recruiter_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_job_recruiter(target_job_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.jobs
    WHERE id = target_job_id AND recruiter_id = auth.uid()
  );
$$;

-- 5. Signup trigger: auto-create profile and NEVER allow self-registered 'admin'
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role TEXT;
BEGIN
  requested_role := NEW.raw_user_meta_data ->> 'role';
  IF requested_role NOT IN ('job_seeker', 'recruiter') THEN
    requested_role := 'job_seeker';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    requested_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 6. Prevent non-admin users from escalating their own role
CREATE OR REPLACE FUNCTION public.prevent_role_escalation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only administrators can change user roles.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_role_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.prevent_role_escalation();

-- 7. Grant schema, table, and helper function privileges (RLS still enforces row-level access)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON public.jobs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.applications TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.saved_jobs TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.reports TO authenticated;

GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.is_recruiter() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_applicant_of_recruiter(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_job_recruiter(UUID) TO authenticated;

-- 8. Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- PROFILES POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Recruiters can view applicant profiles" ON public.profiles;
CREATE POLICY "Recruiters can view applicant profiles"
  ON public.profiles FOR SELECT
  USING (public.is_applicant_of_recruiter(profiles.id));

DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (
    auth.uid() = id
    AND role IN ('job_seeker', 'recruiter')
  );

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- ============================================================================
-- JOBS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Anyone can view open jobs" ON public.jobs;
CREATE POLICY "Anyone can view open jobs"
  ON public.jobs FOR SELECT
  USING (status = 'open' OR recruiter_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "Recruiters can create own jobs" ON public.jobs;
CREATE POLICY "Recruiters can create own jobs"
  ON public.jobs FOR INSERT
  WITH CHECK (
    auth.uid() = recruiter_id
    AND public.is_recruiter()
  );

DROP POLICY IF EXISTS "Recruiters or admins can update jobs" ON public.jobs;
CREATE POLICY "Recruiters or admins can update jobs"
  ON public.jobs FOR UPDATE
  USING (auth.uid() = recruiter_id OR public.is_admin())
  WITH CHECK (auth.uid() = recruiter_id OR public.is_admin());

DROP POLICY IF EXISTS "Recruiters can delete own jobs" ON public.jobs;
CREATE POLICY "Recruiters can delete own jobs"
  ON public.jobs FOR DELETE
  USING (auth.uid() = recruiter_id OR public.is_admin());

-- ============================================================================
-- APPLICATIONS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Applicants can view own applications" ON public.applications;
CREATE POLICY "Applicants can view own applications"
  ON public.applications FOR SELECT
  USING (auth.uid() = applicant_id);

DROP POLICY IF EXISTS "Recruiters can view applications for their jobs" ON public.applications;
CREATE POLICY "Recruiters can view applications for their jobs"
  ON public.applications FOR SELECT
  USING (public.is_job_recruiter(applications.job_id));

DROP POLICY IF EXISTS "Job seekers can apply to open jobs" ON public.applications;
CREATE POLICY "Job seekers can apply to open jobs"
  ON public.applications FOR INSERT
  WITH CHECK (
    auth.uid() = applicant_id
    AND EXISTS (
      SELECT 1 FROM public.jobs
      WHERE jobs.id = applications.job_id
        AND jobs.status = 'open'
    )
  );

DROP POLICY IF EXISTS "Recruiters can update application status" ON public.applications;
CREATE POLICY "Recruiters can update application status"
  ON public.applications FOR UPDATE
  USING (public.is_job_recruiter(applications.job_id))
  WITH CHECK (public.is_job_recruiter(applications.job_id));

-- ============================================================================
-- SAVED JOBS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Users can view own saved jobs" ON public.saved_jobs;
CREATE POLICY "Users can view own saved jobs"
  ON public.saved_jobs FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can save jobs" ON public.saved_jobs;
CREATE POLICY "Users can save jobs"
  ON public.saved_jobs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can remove own saved jobs" ON public.saved_jobs;
CREATE POLICY "Users can remove own saved jobs"
  ON public.saved_jobs FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================================
-- REPORTS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "Authenticated users can report jobs" ON public.reports;
CREATE POLICY "Authenticated users can report jobs"
  ON public.reports FOR INSERT
  WITH CHECK (auth.uid() = reported_by);

DROP POLICY IF EXISTS "Admins can view reports" ON public.reports;
CREATE POLICY "Admins can view reports"
  ON public.reports FOR SELECT
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update reports" ON public.reports;
CREATE POLICY "Admins can update reports"
  ON public.reports FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ============================================================================
-- STORAGE BUCKET & POLICIES FOR PRIVATE RESUMES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('resumes', 'resumes', false)
ON CONFLICT (id) DO UPDATE SET public = false;

DROP POLICY IF EXISTS "Users can upload own resume" ON storage.objects;
CREATE POLICY "Users can upload own resume"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can view own resume" ON storage.objects;
CREATE POLICY "Users can view own resume"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete own resume" ON storage.objects;
CREATE POLICY "Users can delete own resume"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Recruiters can view applicant resumes" ON storage.objects;
CREATE POLICY "Recruiters can view applicant resumes"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'resumes'
    AND EXISTS (
      SELECT 1
      FROM public.profiles p
      JOIN public.applications a ON a.applicant_id = p.id
      JOIN public.jobs j ON j.id = a.job_id
      WHERE p.resume_path = storage.objects.name
        AND j.recruiter_id = auth.uid()
    )
  );
