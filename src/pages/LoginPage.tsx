import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Eye, EyeOff, GraduationCap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { useAuthPageSettings, useText } from "@/hooks/useAuthPageSettings";
import { useLanguage } from "@/contexts/LanguageContext";

const HCAPTCHA_SITEKEY = "95a2f2a2-1fc4-4e28-9af6-9bb21784bb38";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [studentId, setStudentId] = useState("");
  const [sidPassword, setSidPassword] = useState("");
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

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      toast({ title: t("login_captcha_error"), variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password, options: { captchaToken } });
    captchaRef.current?.resetCaptcha();
    setCaptchaToken(null);
    setLoading(false);
    if (error) {
      toast({ title: t("login_failed"), description: error.message, variant: "destructive" });
    } else {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: roleData } = await supabase.from("user_roles").select("role").eq("user_id", user.id).limit(1).maybeSingle();
        navigate(roleData?.role === "admin" ? "/ra-admin" : "/student", { replace: true });
      }
    }
  };

  const handleStudentIdLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!captchaToken) {
      toast({ title: t("login_captcha_error"), variant: "destructive" });
      return;
    }
    setLoading(true);
    const { data: emailResult, error: lookupError } = await supabase.rpc("get_email_by_student_id", { p_student_id: studentId });
    if (lookupError || !emailResult) {
      setLoading(false);
      captchaRef.current?.resetCaptcha();
      setCaptchaToken(null);
      toast({ title: t("login_failed"), description: "Student ID not found.", variant: "destructive" });
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email: emailResult, password: sidPassword, options: { captchaToken } });
    captchaRef.current?.resetCaptcha();
    setCaptchaToken(null);
    setLoading(false);
    if (error) {
      toast({ title: t("login_failed"), description: error.message, variant: "destructive" });
    } else {
      navigate("/student", { replace: true });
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
            <CardTitle className="font-display text-2xl">{t("login_title")}</CardTitle>
            <CardDescription>{t("login_subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="email">
              <TabsList className="w-full mb-4">
                <TabsTrigger value="email" className="flex-1">{t("login_tab_email")}</TabsTrigger>
                <TabsTrigger value="student-id" className="flex-1">{t("login_tab_student_id")}</TabsTrigger>
              </TabsList>

              <TabsContent value="email">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="email">{t("login_email_label")}</Label>
                    <Input id="email" type="email" placeholder={t("login_email_placeholder")} required value={email} onChange={e => setEmail(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="password">{t("login_password_label")}</Label>
                    <div className="relative">
                      <Input id="password" type={showPassword ? "text" : "password"} placeholder={t("login_password_placeholder")} required value={password} onChange={e => setPassword(e.target.value)} />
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
                    {t("login_button")}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="student-id">
                <form onSubmit={handleStudentIdLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="student-id">{t("login_student_id_label")}</Label>
                    <Input id="student-id" placeholder={t("login_student_id_placeholder")} required value={studentId} onChange={e => setStudentId(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="sid-password">{t("login_password_label")}</Label>
                    <div className="relative">
                      <Input id="sid-password" type={showPassword ? "text" : "password"} placeholder={t("login_password_placeholder")} required value={sidPassword} onChange={e => setSidPassword(e.target.value)} />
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
                    {t("login_button")}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            <p className="text-center text-sm text-muted-foreground mt-4">
              {t("login_no_account")}{" "}
              <Link to="/register" className="text-primary hover:underline font-medium">{t("login_register_link")}</Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
