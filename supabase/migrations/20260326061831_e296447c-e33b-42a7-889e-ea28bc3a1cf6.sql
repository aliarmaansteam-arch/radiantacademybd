ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS site_name_size text DEFAULT '2xl',
  ADD COLUMN IF NOT EXISTS subtitle_size text DEFAULT 'lg';