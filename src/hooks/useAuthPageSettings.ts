import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface AuthPageFonts {
  en_family: string;
  en_weight: string;
  en_size: string;
  en_line_height: string;
  bn_family: string;
  bn_weight: string;
  bn_size: string;
  bn_line_height: string;
  apply_globally: boolean;
}

export interface AuthPageContent {
  [key: string]: string;
}

export interface AuthPageSettings {
  id: string;
  status: string;
  fonts: AuthPageFonts;
  content: AuthPageContent;
  version: number;
  published_at: string | null;
  updated_at: string;
}

const DEFAULT_FONTS: AuthPageFonts = {
  en_family: "Inter",
  en_weight: "400",
  en_size: "14px",
  en_line_height: "1.5",
  bn_family: "Mehdi Ekushey",
  bn_weight: "400",
  bn_size: "14px",
  bn_line_height: "1.7",
  apply_globally: false,
};

const DEFAULT_CONTENT: AuthPageContent = {
  login_title: "Welcome Back",
  login_title_bn: "স্বাগতম",
  login_subtitle: "Sign in to your account",
  login_subtitle_bn: "আপনার অ্যাকাউন্টে সাইন ইন করুন",
  login_email_label: "Email",
  login_email_label_bn: "ইমেইল",
  login_email_placeholder: "your@email.com",
  login_email_placeholder_bn: "আপনার@ইমেইল.com",
  login_password_label: "Password",
  login_password_label_bn: "পাসওয়ার্ড",
  login_password_placeholder: "••••••••",
  login_password_placeholder_bn: "••••••••",
  login_button: "Sign In",
  login_button_bn: "সাইন ইন",
  login_tab_email: "Email",
  login_tab_email_bn: "ইমেইল",
  login_tab_student_id: "Student ID",
  login_tab_student_id_bn: "শিক্ষার্থী আইডি",
  login_student_id_label: "Student ID",
  login_student_id_label_bn: "শিক্ষার্থী আইডি",
  login_student_id_placeholder: "RA-2026-00001",
  login_student_id_placeholder_bn: "RA-2026-00001",
  login_no_account: "Don't have an account?",
  login_no_account_bn: "অ্যাকাউন্ট নেই?",
  login_register_link: "Register",
  login_register_link_bn: "নিবন্ধন করুন",
  login_captcha_error: "Please complete the captcha",
  login_captcha_error_bn: "ক্যাপচা সম্পন্ন করুন",
  login_failed: "Login Failed",
  login_failed_bn: "লগইন ব্যর্থ",
  register_title: "Create Account",
  register_title_bn: "অ্যাকাউন্ট তৈরি করুন",
  register_subtitle: "Register as a new student",
  register_subtitle_bn: "নতুন শিক্ষার্থী হিসেবে নিবন্ধন করুন",
  register_name_label: "Full Name",
  register_name_label_bn: "পূর্ণ নাম",
  register_name_placeholder: "Enter your full name",
  register_name_placeholder_bn: "আপনার পূর্ণ নাম লিখুন",
  register_email_label: "Email",
  register_email_label_bn: "ইমেইল",
  register_email_placeholder: "your@email.com",
  register_email_placeholder_bn: "আপনার@ইমেইল.com",
  register_password_label: "Password",
  register_password_label_bn: "পাসওয়ার্ড",
  register_password_placeholder: "Minimum 6 characters",
  register_password_placeholder_bn: "সর্বনিম্ন ৬ অক্ষর",
  register_button: "Create Account",
  register_button_bn: "অ্যাকাউন্ট তৈরি করুন",
  register_has_account: "Already have an account?",
  register_has_account_bn: "ইতিমধ্যে অ্যাকাউন্ট আছে?",
  register_login_link: "Sign In",
  register_login_link_bn: "সাইন ইন",
  register_success_title: "Account Created!",
  register_success_title_bn: "অ্যাকাউন্ট তৈরি হয়েছে!",
  register_success_desc: "Check your email to confirm, then sign in.",
  register_success_desc_bn: "আপনার ইমেইল চেক করুন এবং সাইন ইন করুন।",
  register_password_error: "Password must be at least 6 characters.",
  register_password_error_bn: "পাসওয়ার্ড সর্বনিম্ন ৬ অক্ষর হতে হবে।",
  register_failed: "Registration Failed",
  register_failed_bn: "নিবন্ধন ব্যর্থ",
  brand_name: "Radiant Academy",
  brand_name_bn: "র‌্যাডিয়েন্ট একাডেমি",
};

export { DEFAULT_FONTS, DEFAULT_CONTENT };

// Helper to query the table bypassing strict typing
async function queryAuthSettings(status: string) {
  const { data, error } = await (supabase as any)
    .from("auth_page_settings")
    .select("*")
    .eq("status", status)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  return { data, error };
}

export function useAuthPageSettings() {
  return useQuery({
    queryKey: ["auth_page_settings_published"],
    queryFn: async (): Promise<AuthPageSettings> => {
      const { data, error } = await queryAuthSettings("published");

      if (error || !data) {
        return {
          id: "",
          status: "published",
          fonts: DEFAULT_FONTS,
          content: DEFAULT_CONTENT,
          version: 1,
          published_at: null,
          updated_at: new Date().toISOString(),
        };
      }

      return {
        id: data.id,
        status: data.status,
        fonts: { ...DEFAULT_FONTS, ...data.fonts },
        content: { ...DEFAULT_CONTENT, ...data.content },
        version: data.version,
        published_at: data.published_at,
        updated_at: data.updated_at,
      };
    },
    staleTime: 2 * 60 * 1000,
  });
}

export function useText(content: AuthPageContent | undefined, key: string, isBangla: boolean): string {
  if (!content) return DEFAULT_CONTENT[key] || key;
  const k = isBangla ? `${key}_bn` : key;
  return content[k] || content[key] || DEFAULT_CONTENT[k] || DEFAULT_CONTENT[key] || key;
}
