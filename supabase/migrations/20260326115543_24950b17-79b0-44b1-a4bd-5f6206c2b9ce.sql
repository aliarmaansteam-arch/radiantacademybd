
-- FAQ items table
CREATE TABLE public.faq_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  question TEXT NOT NULL,
  question_bn TEXT DEFAULT '',
  answer TEXT DEFAULT '',
  answer_bn TEXT DEFAULT '',
  category TEXT DEFAULT '',
  category_bn TEXT DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.faq_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage faq_items" ON public.faq_items FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can read published faq_items" ON public.faq_items FOR SELECT TO public
  USING (is_published = true);

-- Add title_size to static_pages
ALTER TABLE public.static_pages ADD COLUMN IF NOT EXISTS title_size TEXT DEFAULT 'lg';

-- Add contact info fields to site_settings
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_email TEXT DEFAULT '';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_phone TEXT DEFAULT '';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_address TEXT DEFAULT '';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_address_bn TEXT DEFAULT '';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_map_embed TEXT DEFAULT '';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_heading TEXT DEFAULT 'Contact Us';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_heading_bn TEXT DEFAULT 'যোগাযোগ করুন';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_subtitle TEXT DEFAULT 'Have questions? We''d love to hear from you.';
ALTER TABLE public.site_settings ADD COLUMN IF NOT EXISTS contact_subtitle_bn TEXT DEFAULT '';
