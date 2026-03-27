import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ImageUpload } from "@/components/ui/image-upload";
import { BilingualInput } from "@/components/BilingualInput";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const FONT_SIZE_OPTIONS = [
  { value: "14px", label: "14px — Small" },
  { value: "16px", label: "16px — Default" },
  { value: "18px", label: "18px — Medium" },
  { value: "20px", label: "20px — Large" },
  { value: "22px", label: "22px — X-Large" },
  { value: "24px", label: "24px — XX-Large" },
];

export default function AdminSiteSettings() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    site_name: "", site_name_bn: "", logo_url: "",
    welcome_title: "", welcome_title_bn: "",
    welcome_subtitle: "", welcome_subtitle_bn: "",
    bangla_enabled: true,
    font_size_en: "18px",
    font_size_bn: "20px",
  });

  const { data, isLoading } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).single();
      return data;
    },
  });

  useEffect(() => {
    if (data) setForm({
      site_name: data.site_name || "", site_name_bn: (data as any).site_name_bn || "",
      logo_url: data.logo_url || "",
      welcome_title: data.welcome_title || "", welcome_title_bn: (data as any).welcome_title_bn || "",
      welcome_subtitle: data.welcome_subtitle || "", welcome_subtitle_bn: (data as any).welcome_subtitle_bn || "",
      bangla_enabled: (data as any).bangla_enabled ?? true,
      font_size_en: (data as any).font_size_en || "18px",
      font_size_bn: (data as any).font_size_bn || "20px",
    });
  }, [data]);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!data?.id) return;
      const { error } = await supabase.from("site_settings").update({ ...form, updated_at: new Date().toISOString() } as any).eq("id", data.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["site_settings"] }); toast({ title: "Settings saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-2xl font-bold">Site Settings</h1>
        <p className="text-sm text-muted-foreground">Manage site name, logo, welcome text, and typography</p>
      </div>
      <Card>
        <CardHeader><CardTitle>General Settings</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={e => { e.preventDefault(); mutation.mutate(); }} className="space-y-4">
            <BilingualInput label="Site Name" value={form.site_name} valueBn={form.site_name_bn} onChange={v => setForm(p => ({ ...p, site_name: v }))} onChangeBn={v => setForm(p => ({ ...p, site_name_bn: v }))} />
            <div><Label>Logo</Label><ImageUpload bucket="course-images" folder="site" value={form.logo_url} onChange={url => setForm(p => ({ ...p, logo_url: url }))} /></div>
            <BilingualInput label="Welcome Title" value={form.welcome_title} valueBn={form.welcome_title_bn} onChange={v => setForm(p => ({ ...p, welcome_title: v }))} onChangeBn={v => setForm(p => ({ ...p, welcome_title_bn: v }))} />
            <BilingualInput label="Welcome Subtitle" value={form.welcome_subtitle} valueBn={form.welcome_subtitle_bn} onChange={v => setForm(p => ({ ...p, welcome_subtitle: v }))} onChangeBn={v => setForm(p => ({ ...p, welcome_subtitle_bn: v }))} />
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <Label className="text-base font-medium">Bangla Language Switcher</Label>
                <p className="text-sm text-muted-foreground">Show the Bangla language toggle button in the navbar</p>
              </div>
              <Switch checked={form.bangla_enabled} onCheckedChange={v => setForm(p => ({ ...p, bangla_enabled: v }))} />
            </div>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving..." : "Save Settings"}</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Typography / Font Sizes</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={e => { e.preventDefault(); mutation.mutate(); }} className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Control the base font size for desktop/laptop screens (≥ 1024px). English uses Georgia (serif), Bangla uses Ekushey.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>English Font Size (Desktop)</Label>
                <Select value={form.font_size_en} onValueChange={v => setForm(p => ({ ...p, font_size_en: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FONT_SIZE_OPTIONS.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">Font: Georgia (serif)</p>
              </div>
              <div>
                <Label>Bangla Font Size (Desktop)</Label>
                <Select value={form.font_size_bn} onValueChange={v => setForm(p => ({ ...p, font_size_bn: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {FONT_SIZE_OPTIONS.map(o => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">Font: Ekushey (Bengali only)</p>
              </div>
            </div>
            <div className="rounded-lg border border-info/30 bg-info/5 p-3 text-sm text-muted-foreground">
              <strong>Preview:</strong> English text at <strong>{form.font_size_en}</strong>, Bangla text at <strong>{form.font_size_bn}</strong> on screens ≥ 1024px. Mobile sizes remain at browser default (16px).
            </div>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving..." : "Save Typography"}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
