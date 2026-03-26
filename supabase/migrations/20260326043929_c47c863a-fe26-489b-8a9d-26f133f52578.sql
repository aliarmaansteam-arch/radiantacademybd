-- Add Bangla (_bn) columns to all CMS tables

ALTER TABLE public.site_settings 
  ADD COLUMN IF NOT EXISTS site_name_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS welcome_title_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS welcome_subtitle_bn text DEFAULT '';

ALTER TABLE public.nav_links 
  ADD COLUMN IF NOT EXISTS label_bn text DEFAULT '';

ALTER TABLE public.landing_sections 
  ADD COLUMN IF NOT EXISTS title_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS content_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS button_text_bn text DEFAULT '';

ALTER TABLE public.footer_sections 
  ADD COLUMN IF NOT EXISTS title_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS description_bn text DEFAULT '';

ALTER TABLE public.footer_links 
  ADD COLUMN IF NOT EXISTS label_bn text DEFAULT '';

ALTER TABLE public.admin_messages 
  ADD COLUMN IF NOT EXISTS author_name_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS role_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS title_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS content_bn text DEFAULT '';

ALTER TABLE public.courses 
  ADD COLUMN IF NOT EXISTS title_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS description_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS duration_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS instructor_bn text DEFAULT '';

ALTER TABLE public.notices 
  ADD COLUMN IF NOT EXISTS title_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS content_bn text DEFAULT '';

ALTER TABLE public.course_categories 
  ADD COLUMN IF NOT EXISTS name_bn text DEFAULT '';

ALTER TABLE public.static_pages 
  ADD COLUMN IF NOT EXISTS title_bn text DEFAULT '',
  ADD COLUMN IF NOT EXISTS content_bn text DEFAULT '';