ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS courses_heading TEXT DEFAULT 'Our Courses',
  ADD COLUMN IF NOT EXISTS courses_heading_bn TEXT DEFAULT 'আমাদের কোর্সসমূহ',
  ADD COLUMN IF NOT EXISTS courses_subtitle TEXT DEFAULT 'Explore our diverse range of courses designed to prepare students for academic excellence.',
  ADD COLUMN IF NOT EXISTS courses_subtitle_bn TEXT DEFAULT 'শিক্ষার্থীদের একাডেমিক উৎকর্ষতার জন্য আমাদের বিভিন্ন কোর্স দেখুন।',
  ADD COLUMN IF NOT EXISTS team_heading TEXT DEFAULT 'Messages from Our Team',
  ADD COLUMN IF NOT EXISTS team_heading_bn TEXT DEFAULT 'আমাদের টিমের বার্তা';