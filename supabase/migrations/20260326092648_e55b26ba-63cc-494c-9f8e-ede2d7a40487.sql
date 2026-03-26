-- Auth page settings table with draft/publish workflow
CREATE TABLE public.auth_page_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  fonts jsonb NOT NULL DEFAULT '{"en_family":"Inter","en_weight":"400","en_size":"14px","en_line_height":"1.5","bn_family":"Mehdi Ekushey","bn_weight":"400","bn_size":"14px","bn_line_height":"1.7","apply_globally":false}'::jsonb,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  version integer NOT NULL DEFAULT 1,
  published_at timestamptz,
  published_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid
);

ALTER TABLE public.auth_page_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage auth_page_settings" ON public.auth_page_settings
  FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Anyone can read published auth_page_settings" ON public.auth_page_settings
  FOR SELECT TO public
  USING (status = 'published');

INSERT INTO public.auth_page_settings (status, version, published_at, content)
VALUES ('published', 1, now(), '{
  "login_title": "Welcome Back",
  "login_title_bn": "স্বাগতম",
  "login_subtitle": "Sign in to your account",
  "login_subtitle_bn": "আপনার অ্যাকাউন্টে সাইন ইন করুন",
  "login_email_label": "Email",
  "login_email_label_bn": "ইমেইল",
  "login_email_placeholder": "your@email.com",
  "login_email_placeholder_bn": "আপনার@ইমেইল.com",
  "login_password_label": "Password",
  "login_password_label_bn": "পাসওয়ার্ড",
  "login_password_placeholder": "••••••••",
  "login_password_placeholder_bn": "••••••••",
  "login_button": "Sign In",
  "login_button_bn": "সাইন ইন",
  "login_tab_email": "Email",
  "login_tab_email_bn": "ইমেইল",
  "login_tab_student_id": "Student ID",
  "login_tab_student_id_bn": "শিক্ষার্থী আইডি",
  "login_student_id_label": "Student ID",
  "login_student_id_label_bn": "শিক্ষার্থী আইডি",
  "login_student_id_placeholder": "RA-2026-00001",
  "login_student_id_placeholder_bn": "RA-2026-00001",
  "login_no_account": "Don''t have an account?",
  "login_no_account_bn": "অ্যাকাউন্ট নেই?",
  "login_register_link": "Register",
  "login_register_link_bn": "নিবন্ধন করুন",
  "login_captcha_error": "Please complete the captcha",
  "login_captcha_error_bn": "ক্যাপচা সম্পন্ন করুন",
  "login_failed": "Login Failed",
  "login_failed_bn": "লগইন ব্যর্থ",
  "register_title": "Create Account",
  "register_title_bn": "অ্যাকাউন্ট তৈরি করুন",
  "register_subtitle": "Register as a new student",
  "register_subtitle_bn": "নতুন শিক্ষার্থী হিসেবে নিবন্ধন করুন",
  "register_name_label": "Full Name",
  "register_name_label_bn": "পূর্ণ নাম",
  "register_name_placeholder": "Enter your full name",
  "register_name_placeholder_bn": "আপনার পূর্ণ নাম লিখুন",
  "register_email_label": "Email",
  "register_email_label_bn": "ইমেইল",
  "register_email_placeholder": "your@email.com",
  "register_email_placeholder_bn": "আপনার@ইমেইল.com",
  "register_password_label": "Password",
  "register_password_label_bn": "পাসওয়ার্ড",
  "register_password_placeholder": "Minimum 6 characters",
  "register_password_placeholder_bn": "সর্বনিম্ন ৬ অক্ষর",
  "register_button": "Create Account",
  "register_button_bn": "অ্যাকাউন্ট তৈরি করুন",
  "register_has_account": "Already have an account?",
  "register_has_account_bn": "ইতিমধ্যে অ্যাকাউন্ট আছে?",
  "register_login_link": "Sign In",
  "register_login_link_bn": "সাইন ইন",
  "register_success_title": "Account Created!",
  "register_success_title_bn": "অ্যাকাউন্ট তৈরি হয়েছে!",
  "register_success_desc": "Check your email to confirm, then sign in.",
  "register_success_desc_bn": "আপনার ইমেইল চেক করুন এবং সাইন ইন করুন।",
  "register_password_error": "Password must be at least 6 characters.",
  "register_password_error_bn": "পাসওয়ার্ড সর্বনিম্ন ৬ অক্ষর হতে হবে।",
  "register_failed": "Registration Failed",
  "register_failed_bn": "নিবন্ধন ব্যর্থ",
  "brand_name": "Radiant Academy",
  "brand_name_bn": "র‌্যাডিয়েন্ট একাডেমি"
}'::jsonb);

CREATE TABLE public.auth_page_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  action text NOT NULL,
  diff_summary text,
  version integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.auth_page_audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read auth_page_audit_log" ON public.auth_page_audit_log
  FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert auth_page_audit_log" ON public.auth_page_audit_log
  FOR INSERT TO authenticated
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));