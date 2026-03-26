import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BilingualInput } from "@/components/BilingualInput";
import { Textarea } from "@/components/ui/textarea";

export default function AdminContactSettings() {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).single();
      return data;
    },
  });

  const [form, setForm] = useState({
    contact_heading: "", contact_heading_bn: "",
    contact_subtitle: "", contact_subtitle_bn: "",
    contact_email: "", contact_phone: "",
    contact_address: "", contact_address_bn: "",
    contact_map_embed: "",
  });

  useEffect(() => {
    if (settings) {
      setForm({
        contact_heading: (settings as any).contact_heading || "Contact Us",
        contact_heading_bn: (settings as any).contact_heading_bn || "",
        contact_subtitle: (settings as any).contact_subtitle || "",
        contact_subtitle_bn: (settings as any).contact_subtitle_bn || "",
        contact_email: (settings as any).contact_email || "",
        contact_phone: (settings as any).contact_phone || "",
        contact_address: (settings as any).contact_address || "",
        contact_address_bn: (settings as any).contact_address_bn || "",
        contact_map_embed: (settings as any).contact_map_embed || "",
      });
    }
  }, [settings]);

  const save = useMutation({
    mutationFn: async () => {
      if (!settings?.id) return;
      const { error } = await supabase.from("site_settings").update({
        ...form,
        updated_at: new Date().toISOString(),
      } as any).eq("id", settings.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["site_settings"] });
      toast({ title: "Contact settings saved" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Contact Page Settings</h1>
        <p className="text-sm text-muted-foreground">Edit the contact page content, details, and form labels</p>
      </div>

      <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-6">
        <Card>
          <CardHeader><CardTitle>Page Heading</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <BilingualInput label="Heading" value={form.contact_heading} valueBn={form.contact_heading_bn}
              onChange={v => setForm(p => ({ ...p, contact_heading: v }))}
              onChangeBn={v => setForm(p => ({ ...p, contact_heading_bn: v }))} />
            <BilingualInput label="Subtitle" value={form.contact_subtitle} valueBn={form.contact_subtitle_bn}
              onChange={v => setForm(p => ({ ...p, contact_subtitle: v }))}
              onChangeBn={v => setForm(p => ({ ...p, contact_subtitle_bn: v }))}
              type="textarea" rows={2} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Contact Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Email</Label><Input value={form.contact_email} onChange={e => setForm(p => ({ ...p, contact_email: e.target.value }))} placeholder="info@example.com" /></div>
            <div><Label>Phone</Label><Input value={form.contact_phone} onChange={e => setForm(p => ({ ...p, contact_phone: e.target.value }))} placeholder="+880 1234 567890" /></div>
            <BilingualInput label="Address" value={form.contact_address} valueBn={form.contact_address_bn}
              onChange={v => setForm(p => ({ ...p, contact_address: v }))}
              onChangeBn={v => setForm(p => ({ ...p, contact_address_bn: v }))} />
            <div>
              <Label>Google Map Embed URL</Label>
              <Input value={form.contact_map_embed} onChange={e => setForm(p => ({ ...p, contact_map_embed: e.target.value }))} placeholder="https://www.google.com/maps/embed?..." />
              <p className="text-xs text-muted-foreground mt-1">Paste the src URL from a Google Maps embed iframe</p>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={save.isPending} className="w-full sm:w-auto">
          {save.isPending ? "Saving..." : "Save Contact Settings"}
        </Button>
      </form>
    </div>
  );
}
