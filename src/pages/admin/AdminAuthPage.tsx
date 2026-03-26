import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { DEFAULT_FONTS, DEFAULT_CONTENT, type AuthPageFonts, type AuthPageContent } from "@/hooks/useAuthPageSettings";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Save, Send, RotateCcw, Eye, History, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

const FONT_OPTIONS = [
  "Inter", "Playfair Display", "Roboto", "Open Sans", "Lato", "Montserrat",
  "Poppins", "Raleway", "Nunito", "Source Sans Pro", "Merriweather", "Georgia",
];

const BN_FONT_OPTIONS = [
  "Mehdi Ekushey", "Noto Sans Bengali", "Hind Siliguri", "Noto Serif Bengali",
];

const WEIGHT_OPTIONS = ["300", "400", "500", "600", "700", "800"];
const SIZE_OPTIONS = ["12px", "13px", "14px", "15px", "16px", "18px"];
const LINE_HEIGHT_OPTIONS = ["1.2", "1.3", "1.4", "1.5", "1.6", "1.7", "1.8", "2.0"];

// Content field definitions for the editor
const LOGIN_FIELDS = [
  { key: "login_title", label: "Page Title" },
  { key: "login_subtitle", label: "Page Subtitle" },
  { key: "login_tab_email", label: "Email Tab Label" },
  { key: "login_tab_student_id", label: "Student ID Tab Label" },
  { key: "login_email_label", label: "Email Label" },
  { key: "login_email_placeholder", label: "Email Placeholder" },
  { key: "login_password_label", label: "Password Label" },
  { key: "login_password_placeholder", label: "Password Placeholder" },
  { key: "login_student_id_label", label: "Student ID Label" },
  { key: "login_student_id_placeholder", label: "Student ID Placeholder" },
  { key: "login_button", label: "Sign In Button" },
  { key: "login_no_account", label: "No Account Text" },
  { key: "login_register_link", label: "Register Link Text" },
  { key: "login_captcha_error", label: "Captcha Error Message" },
  { key: "login_failed", label: "Login Failed Title" },
];

const REGISTER_FIELDS = [
  { key: "register_title", label: "Page Title" },
  { key: "register_subtitle", label: "Page Subtitle" },
  { key: "register_name_label", label: "Full Name Label" },
  { key: "register_name_placeholder", label: "Full Name Placeholder" },
  { key: "register_email_label", label: "Email Label" },
  { key: "register_email_placeholder", label: "Email Placeholder" },
  { key: "register_password_label", label: "Password Label" },
  { key: "register_password_placeholder", label: "Password Placeholder" },
  { key: "register_button", label: "Register Button" },
  { key: "register_has_account", label: "Has Account Text" },
  { key: "register_login_link", label: "Login Link Text" },
  { key: "register_success_title", label: "Success Title" },
  { key: "register_success_desc", label: "Success Description" },
  { key: "register_password_error", label: "Password Error" },
  { key: "register_failed", label: "Registration Failed Title" },
];

const BRAND_FIELDS = [
  { key: "brand_name", label: "Brand Name" },
];

const MAX_FIELD_LENGTH = 200;

function sanitize(str: string): string {
  return str.replace(/<[^>]*>/g, "").trim();
}

export default function AdminAuthPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [fonts, setFonts] = useState<AuthPageFonts>(DEFAULT_FONTS);
  const [content, setContent] = useState<AuthPageContent>(DEFAULT_CONTENT);
  const [dirty, setDirty] = useState(false);
  const [previewLang, setPreviewLang] = useState<"en" | "bn">("en");
  const [previewPage, setPreviewPage] = useState<"login" | "register">("login");
  const [activeTab, setActiveTab] = useState("content");

  // Fetch current draft or published
  const { data: settings, isLoading } = useQuery({
    queryKey: ["admin_auth_page_settings"],
    queryFn: async () => {
      // Try draft first, fall back to published
      const { data: draft } = await supabase
        .from("auth_page_settings" as any)
        .select("*")
        .eq("status", "draft")
        .order("version", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (draft) return draft;

      const { data: published } = await supabase
        .from("auth_page_settings" as any)
        .select("*")
        .eq("status", "published")
        .order("version", { ascending: false })
        .limit(1)
        .maybeSingle();

      return published;
    },
  });

  // Fetch audit log
  const { data: auditLog } = useQuery({
    queryKey: ["auth_page_audit_log"],
    queryFn: async () => {
      const { data } = await supabase
        .from("auth_page_audit_log" as any)
        .select("*")
        .order("created_at", { ascending: false })
        .limit(20);
      return (data || []) as any[];
    },
  });

  // Load settings into state
  useEffect(() => {
    if (settings) {
      setFonts({ ...DEFAULT_FONTS, ...(settings.fonts as any) });
      setContent({ ...DEFAULT_CONTENT, ...(settings.content as any) });
      setDirty(false);
    }
  }, [settings]);

  const updateFont = (key: keyof AuthPageFonts, value: string | boolean) => {
    setFonts(prev => ({ ...prev, [key]: value }));
    setDirty(true);
  };

  const updateContent = (key: string, value: string) => {
    const sanitized = sanitize(value).slice(0, MAX_FIELD_LENGTH);
    setContent(prev => ({ ...prev, [key]: sanitized }));
    setDirty(true);
  };

  // Save draft
  const saveDraft = useMutation({
    mutationFn: async () => {
      const currentVersion = (settings?.version as number) || 1;
      // Upsert draft
      const existingDraft = await supabase
        .from("auth_page_settings" as any)
        .select("id")
        .eq("status", "draft")
        .maybeSingle();

      if (existingDraft.data) {
        await supabase.from("auth_page_settings" as any).update({
          fonts, content, updated_at: new Date().toISOString(), updated_by: user?.id,
        } as any).eq("id", (existingDraft.data as any).id);
      } else {
        await supabase.from("auth_page_settings" as any).insert({
          status: "draft", fonts, content, version: currentVersion + 1,
          updated_by: user?.id,
        } as any);
      }
    },
    onSuccess: () => {
      toast({ title: "Draft Saved" });
      setDirty(false);
      queryClient.invalidateQueries({ queryKey: ["admin_auth_page_settings"] });
    },
    onError: (e: any) => toast({ title: "Save Failed", description: e.message, variant: "destructive" }),
  });

  // Publish
  const publish = useMutation({
    mutationFn: async () => {
      // Mark all existing published as draft (archive)
      await supabase.from("auth_page_settings" as any)
        .update({ status: "draft" } as any)
        .eq("status", "published");

      // Find draft or create new
      const { data: draft } = await supabase
        .from("auth_page_settings" as any)
        .select("id, version")
        .eq("status", "draft")
        .order("version", { ascending: false })
        .limit(1)
        .maybeSingle();

      const newVersion = ((draft?.version as number) || (settings?.version as number) || 0) + 1;

      if (draft) {
        await supabase.from("auth_page_settings" as any).update({
          status: "published", fonts, content,
          published_at: new Date().toISOString(),
          published_by: user?.id,
          updated_by: user?.id,
          updated_at: new Date().toISOString(),
          version: newVersion,
        } as any).eq("id", (draft as any).id);
      } else {
        await supabase.from("auth_page_settings" as any).insert({
          status: "published", fonts, content,
          published_at: new Date().toISOString(),
          published_by: user?.id,
          updated_by: user?.id,
          version: newVersion,
        } as any);
      }

      // Audit log
      await supabase.from("auth_page_audit_log" as any).insert({
        user_id: user?.id,
        action: "publish",
        diff_summary: `Published version ${newVersion}`,
        version: newVersion,
      } as any);
    },
    onSuccess: () => {
      toast({ title: "Published!", description: "Changes are now live." });
      setDirty(false);
      queryClient.invalidateQueries({ queryKey: ["admin_auth_page_settings"] });
      queryClient.invalidateQueries({ queryKey: ["auth_page_settings_published"] });
      queryClient.invalidateQueries({ queryKey: ["auth_page_audit_log"] });
    },
    onError: (e: any) => toast({ title: "Publish Failed", description: e.message, variant: "destructive" }),
  });

  // Rollback to last published
  const rollback = useMutation({
    mutationFn: async () => {
      // Delete all drafts
      await supabase.from("auth_page_settings" as any).delete().eq("status", "draft");

      await supabase.from("auth_page_audit_log" as any).insert({
        user_id: user?.id,
        action: "rollback",
        diff_summary: "Rolled back to last published version",
        version: (settings?.version as number) || 1,
      } as any);
    },
    onSuccess: () => {
      toast({ title: "Rolled Back", description: "Reverted to last published version." });
      queryClient.invalidateQueries({ queryKey: ["admin_auth_page_settings"] });
      queryClient.invalidateQueries({ queryKey: ["auth_page_audit_log"] });
    },
  });

  const t = (key: string) => {
    const k = previewLang === "bn" ? `${key}_bn` : key;
    return content[k] || content[key] || "";
  };

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const isDraft = settings?.status === "draft";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Auth Page Editor</h1>
          <p className="text-sm text-muted-foreground">Customize Sign In & Sign Up page text, fonts, and languages</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {isDraft && <Badge variant="outline" className="badge-warning">Draft</Badge>}
          {dirty && <Badge variant="outline" className="badge-info">Unsaved</Badge>}
          <Button variant="outline" size="sm" onClick={() => rollback.mutate()} disabled={rollback.isPending}>
            <RotateCcw className="h-4 w-4 mr-1" /> Rollback
          </Button>
          <Button variant="outline" size="sm" onClick={() => saveDraft.mutate()} disabled={saveDraft.isPending || !dirty}>
            <Save className="h-4 w-4 mr-1" /> Save Draft
          </Button>
          <Button size="sm" onClick={() => publish.mutate()} disabled={publish.isPending}>
            <Send className="h-4 w-4 mr-1" /> Publish
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="fonts">Fonts</TabsTrigger>
          <TabsTrigger value="preview"><Eye className="h-4 w-4 mr-1" /> Preview</TabsTrigger>
          <TabsTrigger value="history"><History className="h-4 w-4 mr-1" /> History</TabsTrigger>
        </TabsList>

        {/* Content Tab */}
        <TabsContent value="content" className="space-y-6 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Brand</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {BRAND_FIELDS.map(f => (
                <ContentFieldRow key={f.key} field={f} content={content} onChange={updateContent} />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Sign In Page</CardTitle>
              <CardDescription>All text shown on the login page</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {LOGIN_FIELDS.map(f => (
                <ContentFieldRow key={f.key} field={f} content={content} onChange={updateContent} />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Sign Up Page</CardTitle>
              <CardDescription>All text shown on the registration page</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {REGISTER_FIELDS.map(f => (
                <ContentFieldRow key={f.key} field={f} content={content} onChange={updateContent} />
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Fonts Tab */}
        <TabsContent value="fonts" className="space-y-6 mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">English Font</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Font Family</Label>
                  <Select value={fonts.en_family} onValueChange={v => updateFont("en_family", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {FONT_OPTIONS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Font Weight</Label>
                  <Select value={fonts.en_weight} onValueChange={v => updateFont("en_weight", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {WEIGHT_OPTIONS.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Base Size</Label>
                  <Select value={fonts.en_size} onValueChange={v => updateFont("en_size", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SIZE_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Line Height</Label>
                  <Select value={fonts.en_line_height} onValueChange={v => updateFont("en_line_height", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {LINE_HEIGHT_OPTIONS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="p-4 rounded-lg bg-muted" style={{ fontFamily: fonts.en_family, fontWeight: Number(fonts.en_weight), fontSize: fonts.en_size, lineHeight: fonts.en_line_height }}>
                  Sample: The quick brown fox jumps over the lazy dog.
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Bangla Font</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Font Family</Label>
                  <Select value={fonts.bn_family} onValueChange={v => updateFont("bn_family", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {BN_FONT_OPTIONS.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Font Weight</Label>
                  <Select value={fonts.bn_weight} onValueChange={v => updateFont("bn_weight", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {WEIGHT_OPTIONS.map(w => <SelectItem key={w} value={w}>{w}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Base Size</Label>
                  <Select value={fonts.bn_size} onValueChange={v => updateFont("bn_size", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {SIZE_OPTIONS.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Line Height</Label>
                  <Select value={fonts.bn_line_height} onValueChange={v => updateFont("bn_line_height", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {LINE_HEIGHT_OPTIONS.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="p-4 rounded-lg bg-muted font-bangla" style={{ fontFamily: `"${fonts.bn_family}", "Playfair Display", Georgia, serif`, fontWeight: Number(fonts.bn_weight), fontSize: fonts.bn_size, lineHeight: fonts.bn_line_height }}>
                  নমুনা: দ্রুত বাদামী শেয়াল অলস কুকুরের উপর দিয়ে লাফিয়ে যায়।
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <Label>Apply fonts globally (not just auth pages)</Label>
                <p className="text-xs text-muted-foreground">When enabled, these font settings apply site-wide</p>
              </div>
              <Switch checked={fonts.apply_globally} onCheckedChange={v => updateFont("apply_globally", v)} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preview Tab */}
        <TabsContent value="preview" className="mt-4">
          <div className="flex gap-2 mb-4">
            <Button variant={previewLang === "en" ? "default" : "outline"} size="sm" onClick={() => setPreviewLang("en")}>English</Button>
            <Button variant={previewLang === "bn" ? "default" : "outline"} size="sm" onClick={() => setPreviewLang("bn")}>বাংলা</Button>
            <Separator orientation="vertical" className="h-8" />
            <Button variant={previewPage === "login" ? "default" : "outline"} size="sm" onClick={() => setPreviewPage("login")}>Sign In</Button>
            <Button variant={previewPage === "register" ? "default" : "outline"} size="sm" onClick={() => setPreviewPage("register")}>Sign Up</Button>
          </div>

          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div className="bg-gradient-to-br from-primary/5 to-accent/5 p-8 flex justify-center min-h-[500px]"
                style={{
                  fontFamily: previewLang === "bn"
                    ? `"${fonts.bn_family}", "Playfair Display", Georgia, serif`
                    : `"${fonts.en_family}", sans-serif`,
                  fontWeight: Number(previewLang === "bn" ? fonts.bn_weight : fonts.en_weight),
                  fontSize: previewLang === "bn" ? fonts.bn_size : fonts.en_size,
                  lineHeight: previewLang === "bn" ? fonts.bn_line_height : fonts.en_line_height,
                }}
              >
                <div className="w-full max-w-md">
                  <div className="text-center mb-6">
                    <span className="font-display text-2xl font-bold">{t("brand_name")}</span>
                  </div>
                  <div className="bg-card rounded-xl border p-6 shadow-sm">
                    {previewPage === "login" ? (
                      <LoginPreview t={t} />
                    ) : (
                      <RegisterPreview t={t} />
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Change History</CardTitle>
            </CardHeader>
            <CardContent>
              {!auditLog?.length ? (
                <p className="text-sm text-muted-foreground">No changes recorded yet.</p>
              ) : (
                <ScrollArea className="max-h-[400px]">
                  <div className="space-y-3">
                    {auditLog.map((log: any) => (
                      <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <History className="h-4 w-4 mt-0.5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{log.action} — v{log.version}</p>
                          <p className="text-xs text-muted-foreground">{log.diff_summary}</p>
                          <p className="text-xs text-muted-foreground">{format(new Date(log.created_at), "PPp")}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Bilingual content field row
function ContentFieldRow({ field, content, onChange }: {
  field: { key: string; label: string };
  content: AuthPageContent;
  onChange: (key: string, value: string) => void;
}) {
  const enVal = content[field.key] || "";
  const bnVal = content[`${field.key}_bn`] || "";

  return (
    <div className="space-y-1">
      <Label className="text-xs font-medium">{field.label}</Label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div>
          <Input
            value={enVal}
            onChange={e => onChange(field.key, e.target.value)}
            placeholder={`${field.label} (English)`}
            maxLength={MAX_FIELD_LENGTH}
          />
          <div className="flex justify-between mt-0.5">
            <span className="text-[10px] text-muted-foreground">English</span>
            <span className={`text-[10px] ${enVal.length > MAX_FIELD_LENGTH * 0.9 ? "text-destructive" : "text-muted-foreground"}`}>
              {enVal.length}/{MAX_FIELD_LENGTH}
            </span>
          </div>
        </div>
        <div>
          <Input
            value={bnVal}
            onChange={e => onChange(`${field.key}_bn`, e.target.value)}
            placeholder={`${field.label} (বাংলা)`}
            className="font-bangla"
            maxLength={MAX_FIELD_LENGTH}
          />
          <div className="flex justify-between mt-0.5">
            <span className="text-[10px] text-muted-foreground font-bangla">বাংলা</span>
            <span className={`text-[10px] ${bnVal.length > MAX_FIELD_LENGTH * 0.9 ? "text-destructive" : "text-muted-foreground"}`}>
              {bnVal.length}/{MAX_FIELD_LENGTH}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// Preview components
function LoginPreview({ t }: { t: (key: string) => string }) {
  return (
    <>
      <div className="text-center mb-4">
        <h2 className="font-display text-xl font-bold">{t("login_title")}</h2>
        <p className="text-sm text-muted-foreground">{t("login_subtitle")}</p>
      </div>
      <div className="flex gap-1 mb-4 bg-muted rounded-lg p-1">
        <div className="flex-1 text-center py-1.5 text-xs rounded-md bg-background font-medium">{t("login_tab_email")}</div>
        <div className="flex-1 text-center py-1.5 text-xs rounded-md text-muted-foreground">{t("login_tab_student_id")}</div>
      </div>
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium">{t("login_email_label")}</label>
          <div className="mt-1 h-9 rounded-md border bg-background px-3 flex items-center text-sm text-muted-foreground">
            {t("login_email_placeholder")}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">{t("login_password_label")}</label>
          <div className="mt-1 h-9 rounded-md border bg-background px-3 flex items-center text-sm text-muted-foreground">
            {t("login_password_placeholder")}
          </div>
        </div>
        <div className="h-[78px] rounded-md border bg-muted/30 flex items-center justify-center text-xs text-muted-foreground">
          hCaptcha widget
        </div>
        <div className="h-9 rounded-md bg-primary flex items-center justify-center text-sm font-medium text-primary-foreground">
          {t("login_button")}
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground mt-4">
        {t("login_no_account")} <span className="text-primary font-medium">{t("login_register_link")}</span>
      </p>
    </>
  );
}

function RegisterPreview({ t }: { t: (key: string) => string }) {
  return (
    <>
      <div className="text-center mb-4">
        <h2 className="font-display text-xl font-bold">{t("register_title")}</h2>
        <p className="text-sm text-muted-foreground">{t("register_subtitle")}</p>
      </div>
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium">{t("register_name_label")}</label>
          <div className="mt-1 h-9 rounded-md border bg-background px-3 flex items-center text-sm text-muted-foreground">
            {t("register_name_placeholder")}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">{t("register_email_label")}</label>
          <div className="mt-1 h-9 rounded-md border bg-background px-3 flex items-center text-sm text-muted-foreground">
            {t("register_email_placeholder")}
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">{t("register_password_label")}</label>
          <div className="mt-1 h-9 rounded-md border bg-background px-3 flex items-center text-sm text-muted-foreground">
            {t("register_password_placeholder")}
          </div>
        </div>
        <div className="h-[78px] rounded-md border bg-muted/30 flex items-center justify-center text-xs text-muted-foreground">
          hCaptcha widget
        </div>
        <div className="h-9 rounded-md bg-primary flex items-center justify-center text-sm font-medium text-primary-foreground">
          {t("register_button")}
        </div>
      </div>
      <p className="text-center text-xs text-muted-foreground mt-4">
        {t("register_has_account")} <span className="text-primary font-medium">{t("register_login_link")}</span>
      </p>
    </>
  );
}
