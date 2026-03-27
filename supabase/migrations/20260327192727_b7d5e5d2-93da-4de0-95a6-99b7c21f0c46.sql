ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS bn_body_weight text DEFAULT '400',
  ADD COLUMN IF NOT EXISTS bn_heading_weight text DEFAULT '600';