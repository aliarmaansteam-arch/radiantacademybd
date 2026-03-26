
-- Create a public view exposing only non-sensitive teacher columns
CREATE VIEW public.teachers_public
WITH (security_invoker = on) AS
SELECT id, full_name, subject, bio, avatar_url, is_active, created_at
FROM public.teachers;

-- Drop the overly permissive public SELECT policy
DROP POLICY "Anyone can read teachers" ON public.teachers;

-- Allow public to read only the safe view
GRANT SELECT ON public.teachers_public TO anon, authenticated;

-- Authenticated users can still read full teacher details
CREATE POLICY "Authenticated can read teachers"
ON public.teachers
FOR SELECT
TO authenticated
USING (true);
