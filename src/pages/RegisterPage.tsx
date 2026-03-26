import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, GraduationCap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useAuthPageSettings, useText } from "@/hooks/useAuthPageSettings";
import { useLanguage } from "@/contexts/LanguageContext";

const HCAPTCHA_SITEKEY = "95a2f2a2-1fc4-4e28-9af6-9bb21784bb38";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<HCaptcha>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  const { data: settings } = useAuthPageSettings();
  const { language } = useLanguage();
  const isBn = language === "bn";
  const t = (key: string) => useText(settings?.content, key, isBn);

  const fontStyle = settings?.fonts ? {
    fontFamily: isBn
      ? `"${settings.fonts.bn_family}", "Playfair Display", Georgia, serif`
      : `"${settings.fonts.en_family}", sans-serif`,
    fontWeight: Number(isBn ? settings.fonts.bn_weight : settings.fonts.en_weight),
    fontSize: isBn ? settings.fonts.bn_size : settings.fonts.en_size,
    lineHeight: isBn ? settings.fonts.bn_line_height : settings.fonts.en_line_height,
  } : {};

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({ title: "Error", description: t("register_password_error"), variant: "destructive" });
      return;
    }
    if (!captchaToken) {
      toast({ title: t("login_captcha_error"), variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: fullName }, emailRedirectTo: window.location.origin, captchaToken },
    });
    captchaRef.current?.resetCaptcha();
    setCaptchaToken(null);
    setLoading(false);
    if (error) {
      toast({ title: t("register_failed"), description: error.message, variant: "destructive" });
    } else {
      toast({ title: t("register_success_title"), description: t("register_success_desc") });
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 to-accent/5 p-4" style={fontStyle}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2">
            <GraduationCap className="h-10 w-10 text-primary" />
            <span className="font-display text-2xl font-bold">{t("brand_name")}</span>
          </Link>
        </div>

        <Card>
          <CardHeader className="text-center">
            <CardTitle className="font-display text-2xl">{t("register_title")}</CardTitle>
            <CardDescription>{t("register_subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <Label htmlFor="fullname">{t("register_name_label")}</Label>
                <Input id="fullname" placeholder={t("register_name_placeholder")} required value={fullName} onChange={e => setFullName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="email">{t("register_email_label")}</Label>
                <Input id="email" type="email" placeholder={t("register_email_placeholder")} required value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="password">{t("register_password_label")}</Label>
                <div className="relative">
                  <Input id="password" type={showPassword ? "text" : "password"} placeholder={t("register_password_placeholder")} required value={password} onChange={e => setPassword(e.target.value)} />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="flex justify-center">
                <HCaptcha sitekey={HCAPTCHA_SITEKEY} onVerify={setCaptchaToken} onExpire={() => setCaptchaToken(null)} ref={captchaRef} />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                {t("register_button")}
              </Button>
            </form>

            <p className="text-center text-sm text-muted-foreground mt-4">
              {t("register_has_account")}{" "}
              <Link to="/login" className="text-primary hover:underline font-medium">{t("register_login_link")}</Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
