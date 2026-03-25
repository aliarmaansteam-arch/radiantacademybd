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

export default function AdminSiteSettings() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [form, setForm] = useState({ site_name: "", logo_url: "", welcome_title: "", welcome_subtitle: "" });

  const { data, isLoading } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).single();
      return data;
    },
  });

  useEffect(() => {
    if (data) setForm({ site_name: data.site_name || "", logo_url: data.logo_url || "", welcome_title: data.welcome_title || "", welcome_subtitle: data.welcome_subtitle || "" });
  }, [data]);

  const mutation = useMutation({
    mutationFn: async () => {
      if (!data?.id) return;
      const { error } = await supabase.from("site_settings").update({ ...form, updated_at: new Date().toISOString() }).eq("id", data.id);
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
        <p className="text-sm text-muted-foreground">Manage site name, logo, and welcome text</p>
      </div>
      <Card>
        <CardHeader><CardTitle>General Settings</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={e => { e.preventDefault(); mutation.mutate(); }} className="space-y-4">
            <div><Label>Site Name</Label><Input value={form.site_name} onChange={e => setForm(p => ({ ...p, site_name: e.target.value }))} /></div>
            <div><Label>Logo</Label><ImageUpload bucket="course-images" folder="site" value={form.logo_url} onChange={url => setForm(p => ({ ...p, logo_url: url }))} /></div>
            <div><Label>Welcome Title</Label><Input value={form.welcome_title} onChange={e => setForm(p => ({ ...p, welcome_title: e.target.value }))} /></div>
            <div><Label>Welcome Subtitle</Label><Input value={form.welcome_subtitle} onChange={e => setForm(p => ({ ...p, welcome_subtitle: e.target.value }))} /></div>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Saving..." : "Save Settings"}</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
