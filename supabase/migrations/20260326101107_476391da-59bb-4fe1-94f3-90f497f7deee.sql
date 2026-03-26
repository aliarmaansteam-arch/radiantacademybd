ALTER TABLE public.course_categories 
ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES public.course_categories(id) ON DELETE SET NULL DEFAULT NULL;