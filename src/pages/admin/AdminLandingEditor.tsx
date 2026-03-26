import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2, Eye, Settings, Layout, Type, Image as ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { MultiImageUpload } from "@/components/ui/multi-image-upload";
import { BilingualInput } from "@/components/BilingualInput";
import { ImageUpload } from "@/components/ui/image-upload";

/* ── Size options for heading selectors ── */
const SIZE_OPTIONS = [
  { value: "sm", label: "XS" },
  { value: "base", label: "S" },
  { value: "lg", label: "M" },
  { value: "xl", label: "L" },
  { value: "2xl", label: "XL" },
  { value: "3xl", label: "2XL" },
  { value: "4xl", label: "3XL" },
  { value: "5xl", label: "4XL" },
  { value: "6xl", label: "5XL" },
  { value: "7xl", label: "6XL" },
];

function SizeSelector({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      <Label className="text-xs text-muted-foreground whitespace-nowrap">{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-24 h-8 text-xs"><SelectValue /></SelectTrigger>
        <SelectContent>
          {SIZE_OPTIONS.map(s => <SelectItem key={s.value} value={s.value}>{s.label} ({s.value})</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}

/* ── Landing Sections (Hero / Content blocks) ── */
const emptySection = {
  title: "", title_bn: "", content: "", content_bn: "",
  images: [] as string[],
  button_text: "", button_text_bn: "", button_path: "",
  is_featured: false, sort_order: 0,
};

function parseImages(imageUrl: string | null): string[] {
  if (!imageUrl) return [];
  try { const p = JSON.parse(imageUrl); if (Array.isArray(p)) return p; } catch { if (imageUrl?.startsWith("http")) return [imageUrl]; }
  return [];
}

export default function AdminLandingEditor() {
  const { toast } = useToast();
  const qc = useQueryClient();

  /* ── Section dialog state ── */
  const [secOpen, setSecOpen] = useState(false);
  const [secEditing, setSecEditing] = useState<any>(null);
  const [secForm, setSecForm] = useState(emptySection);

  /* ── Site settings for hero text ── */
  const { data: siteSettings, isLoading: settingsLoading } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).single();
      return data;
    },
  });

  const [heroForm, setHeroForm] = useState<any>(null);

  // Initialize heroForm when siteSettings loads
  if (siteSettings && !heroForm) {
    setHeroForm({
      welcome_title: siteSettings.welcome_title || "",
      welcome_title_bn: siteSettings.welcome_title_bn || "",
      welcome_subtitle: siteSettings.welcome_subtitle || "",
      welcome_subtitle_bn: siteSettings.welcome_subtitle_bn || "",
      site_name: siteSettings.site_name || "",
      site_name_bn: siteSettings.site_name_bn || "",
      logo_url: siteSettings.logo_url || "",
      courses_heading: (siteSettings as any).courses_heading || "Our Courses",
      courses_heading_bn: (siteSettings as any).courses_heading_bn || "আমাদের কোর্সসমূহ",
      courses_subtitle: (siteSettings as any).courses_subtitle || "",
      courses_subtitle_bn: (siteSettings as any).courses_subtitle_bn || "",
      team_heading: (siteSettings as any).team_heading || "Messages from Our Team",
      team_heading_bn: (siteSettings as any).team_heading_bn || "আমাদের টিমের বার্তা",
      h1_size: (siteSettings as any).h1_size || "2xl sm:4xl md:6xl",
      h2_size: (siteSettings as any).h2_size || "3xl md:4xl",
      h3_size: (siteSettings as any).h3_size || "lg",
    });
  }

  const saveHero = useMutation({
    mutationFn: async () => {
      if (!siteSettings || !heroForm) return;
      const { error } = await supabase.from("site_settings").update({
        welcome_title: heroForm.welcome_title,
        welcome_title_bn: heroForm.welcome_title_bn,
        welcome_subtitle: heroForm.welcome_subtitle,
        welcome_subtitle_bn: heroForm.welcome_subtitle_bn,
        site_name: heroForm.site_name,
        site_name_bn: heroForm.site_name_bn,
        logo_url: heroForm.logo_url,
        courses_heading: heroForm.courses_heading,
        courses_heading_bn: heroForm.courses_heading_bn,
        courses_subtitle: heroForm.courses_subtitle,
        courses_subtitle_bn: heroForm.courses_subtitle_bn,
        team_heading: heroForm.team_heading,
        team_heading_bn: heroForm.team_heading_bn,
        h1_size: heroForm.h1_size,
        h2_size: heroForm.h2_size,
        h3_size: heroForm.h3_size,
        updated_at: new Date().toISOString(),
      } as any).eq("id", siteSettings.id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["site_settings"] }); toast({ title: "Hero settings saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  /* ── Landing sections CRUD ── */
  const { data: sections, isLoading: sectionsLoading } = useQuery({
    queryKey: ["landing_sections"],
    queryFn: async () => { const { data } = await supabase.from("landing_sections").select("*").order("sort_order"); return data || []; },
  });

  const saveSec = useMutation({
    mutationFn: async () => {
      const payload = {
        title: secForm.title, title_bn: secForm.title_bn,
        content: secForm.content, content_bn: secForm.content_bn,
        image_url: JSON.stringify(secForm.images),
        button_text: secForm.button_text, button_text_bn: secForm.button_text_bn,
        button_path: secForm.button_path,
        is_featured: secForm.is_featured,
        sort_order: secForm.sort_order,
        updated_at: new Date().toISOString(),
      };
      if (secEditing) {
        const { error } = await supabase.from("landing_sections").update(payload as any).eq("id", secEditing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("landing_sections").insert(payload as any);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["landing_sections"] }); setSecOpen(false); toast({ title: "Section saved" }); },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const delSec = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("landing_sections").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["landing_sections"] }); toast({ title: "Section deleted" }); },
  });

  const openNewSec = () => { setSecEditing(null); setSecForm(emptySection); setSecOpen(true); };
  const openEditSec = (item: any) => {
    setSecEditing(item);
    setSecForm({
      title: item.title, title_bn: item.title_bn || "",
      content: item.content || "", content_bn: item.content_bn || "",
      images: parseImages(item.image_url),
      button_text: item.button_text || "", button_text_bn: item.button_text_bn || "",
      button_path: item.button_path || "",
      is_featured: item.is_featured, sort_order: item.sort_order,
    });
    setSecOpen(true);
  };

  const isLoading = settingsLoading || sectionsLoading;
  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Landing Page Editor</h1>
        <p className="text-sm text-muted-foreground">Design and manage all aspects of your landing page</p>
      </div>

      <Tabs defaultValue="hero" className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-3">
          <TabsTrigger value="hero" className="flex items-center gap-2"><Settings className="h-4 w-4" />Hero & Branding</TabsTrigger>
          <TabsTrigger value="sections" className="flex items-center gap-2"><Layout className="h-4 w-4" />Content Sections</TabsTrigger>
          <TabsTrigger value="preview" className="flex items-center gap-2"><Eye className="h-4 w-4" />Preview Tips</TabsTrigger>
        </TabsList>

        {/* ═══════ TAB: Hero & Branding ═══════ */}
        <TabsContent value="hero" className="space-y-6 mt-4">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Type className="h-5 w-5" />Site Branding</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {heroForm && (
                <>
                  <BilingualInput label="Site Name" value={heroForm.site_name} valueBn={heroForm.site_name_bn}
                    onChange={v => setHeroForm((p: any) => ({ ...p, site_name: v }))}
                    onChangeBn={v => setHeroForm((p: any) => ({ ...p, site_name_bn: v }))} />
                  <div>
                    <Label>Logo</Label>
                    <ImageUpload bucket="course-images" folder="branding" value={heroForm.logo_url}
                      onChange={url => setHeroForm((p: any) => ({ ...p, logo_url: url }))} />
                  </div>
                  <div className="pt-2">
                    <Button onClick={() => saveHero.mutate()} disabled={saveHero.isPending}>
                      {saveHero.isPending ? "Saving..." : "Save Branding"}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Type className="h-5 w-5" />Hero Text (H1 & Subtitle)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {heroForm && (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="font-semibold">Welcome Title (H1)</Label>
                      <SizeSelector label="Size" value={heroForm.h1_size} onChange={v => setHeroForm((p: any) => ({ ...p, h1_size: v }))} />
                    </div>
                    <BilingualInput label="" value={heroForm.welcome_title} valueBn={heroForm.welcome_title_bn}
                      onChange={v => setHeroForm((p: any) => ({ ...p, welcome_title: v }))}
                      onChangeBn={v => setHeroForm((p: any) => ({ ...p, welcome_title_bn: v }))}
                      placeholder="Main heading displayed on hero" />
                  </div>
                  <BilingualInput label="Welcome Subtitle" value={heroForm.welcome_subtitle} valueBn={heroForm.welcome_subtitle_bn}
                    onChange={v => setHeroForm((p: any) => ({ ...p, welcome_subtitle: v }))}
                    onChangeBn={v => setHeroForm((p: any) => ({ ...p, welcome_subtitle_bn: v }))}
                    type="textarea" placeholder="Subtext below the heading" />
                  <div className="pt-2">
                    <Button onClick={() => saveHero.mutate()} disabled={saveHero.isPending}>
                      {saveHero.isPending ? "Saving..." : "Save Hero Settings"}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Type className="h-5 w-5" />Section Headings (H2)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              {heroForm && (
                <>
                  <BilingualInput label="Courses Section Heading" value={heroForm.courses_heading} valueBn={heroForm.courses_heading_bn}
                    onChange={v => setHeroForm((p: any) => ({ ...p, courses_heading: v }))}
                    onChangeBn={v => setHeroForm((p: any) => ({ ...p, courses_heading_bn: v }))}
                    placeholder="Our Courses" />
                  <BilingualInput label="Courses Section Subtitle" value={heroForm.courses_subtitle} valueBn={heroForm.courses_subtitle_bn}
                    onChange={v => setHeroForm((p: any) => ({ ...p, courses_subtitle: v }))}
                    onChangeBn={v => setHeroForm((p: any) => ({ ...p, courses_subtitle_bn: v }))}
                    type="textarea" placeholder="Description below the courses heading" />
                  <BilingualInput label="Team Messages Heading" value={heroForm.team_heading} valueBn={heroForm.team_heading_bn}
                    onChange={v => setHeroForm((p: any) => ({ ...p, team_heading: v }))}
                    onChangeBn={v => setHeroForm((p: any) => ({ ...p, team_heading_bn: v }))}
                    placeholder="Messages from Our Team" />
                  <div className="pt-2">
                    <Button onClick={() => saveHero.mutate()} disabled={saveHero.isPending}>
                      {saveHero.isPending ? "Saving..." : "Save Section Headings"}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2"><Type className="h-5 w-5" />Typography Sizes</CardTitle></CardHeader>
            <CardContent className="space-y-6">
              {heroForm && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label className="font-semibold">H1 — Hero Title Size</Label>
                      <Select value={heroForm.h1_size} onValueChange={v => setHeroForm((p: any) => ({ ...p, h1_size: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {H1_SIZES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <p className={`font-display font-bold text-${heroForm.h1_size.split(" ")[0]} leading-tight`}>Aa আ</p>
                    </div>
                    <div className="space-y-2">
                      <Label className="font-semibold">H2 — Section Headings</Label>
                      <Select value={heroForm.h2_size} onValueChange={v => setHeroForm((p: any) => ({ ...p, h2_size: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {H2_SIZES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <p className={`font-display font-bold text-${heroForm.h2_size.split(" ")[0]} leading-tight`}>Aa আ</p>
                    </div>
                    <div className="space-y-2">
                      <Label className="font-semibold">H3 — Card Titles</Label>
                      <Select value={heroForm.h3_size} onValueChange={v => setHeroForm((p: any) => ({ ...p, h3_size: v }))}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {H3_SIZES.map(s => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <p className={`font-display font-semibold text-${heroForm.h3_size} leading-tight`}>Aa আ</p>
                    </div>
                  </div>
                  <div className="pt-2">
                    <Button onClick={() => saveHero.mutate()} disabled={saveHero.isPending}>
                      {saveHero.isPending ? "Saving..." : "Save Typography Settings"}
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Type className="h-5 w-5" />Typography Guide</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              <p><strong>H1</strong> — Hero title (Welcome Title above). Displayed large on the landing hero section.</p>
              <p><strong>H2</strong> — Section headings like "Our Courses", "Messages from Our Team".</p>
              <p><strong>H3</strong> — Card titles (course names, team member names).</p>
              <p><strong>Carousel Images</strong> — Managed per section below. The featured (hero) section's images become the hero carousel.</p>
              <p className="text-xs mt-3 border-t pt-3 border-border">
                <strong>Font behavior:</strong> English text uses serif (Playfair Display) for headings. Bangla text uses Mehdi Ekushey Unicode. When in Bangla mode, English text renders in serif.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════ TAB: Content Sections ═══════ */}
        <TabsContent value="sections" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">Each section can have its own carousel images, title, content, and CTA button.</p>
            <Button onClick={openNewSec}><Plus className="h-4 w-4 mr-2" />Add Section</Button>
          </div>

          <Card><CardContent className="p-0">
            {(sections || []).length === 0 ? (
              <p className="text-center text-muted-foreground py-12">No sections yet. Add one to get started.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Images</TableHead>
                    <TableHead>Featured (Hero)</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(sections || []).map((item: any) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.title || "(No title)"}</TableCell>
                      <TableCell>{parseImages(item.image_url).length} image(s)</TableCell>
                      <TableCell>{item.is_featured ? "⭐ Hero" : "—"}</TableCell>
                      <TableCell>{item.sort_order}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEditSec(item)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => delSec.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent></Card>
        </TabsContent>

        {/* ═══════ TAB: Preview Tips ═══════ */}
        <TabsContent value="preview" className="mt-4">
          <Card>
            <CardHeader><CardTitle>How the Landing Page Works</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-3">
              <p>✅ <strong>Hero Section:</strong> The section marked as "Featured (Hero)" provides the carousel images and overlay text. If no title/content is set, the hero defaults to the Welcome Title from Hero & Branding settings above.</p>
              <p>✅ <strong>Carousel:</strong> Add multiple images to any section. The hero section's images display as a full-width auto-swiping carousel.</p>
              <p>✅ <strong>CTA Button:</strong> Each section can have a call-to-action button with custom text and link path.</p>
              <p>✅ <strong>Sort Order:</strong> Sections render in ascending sort order. The hero section always appears at the top regardless of order.</p>
              <p>✅ <strong>Bilingual:</strong> All text fields support English and Bangla. The language toggle in the navbar switches between them.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ── Section Add/Edit Dialog ── */}
      <Dialog open={secOpen} onOpenChange={setSecOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{secEditing ? "Edit" : "Add"} Landing Section</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); saveSec.mutate(); }} className="space-y-4">
            <BilingualInput label="Title (H2 — optional)" value={secForm.title} valueBn={secForm.title_bn}
              onChange={v => setSecForm(p => ({ ...p, title: v }))}
              onChangeBn={v => setSecForm(p => ({ ...p, title_bn: v }))}
              placeholder="Leave empty for image-only banner" />
            <BilingualInput label="Content" value={secForm.content} valueBn={secForm.content_bn}
              onChange={v => setSecForm(p => ({ ...p, content: v }))}
              onChangeBn={v => setSecForm(p => ({ ...p, content_bn: v }))}
              type="textarea" />
            <div>
              <Label className="flex items-center gap-2"><ImageIcon className="h-4 w-4" />Carousel Images</Label>
              <MultiImageUpload bucket="course-images" folder="landing" value={secForm.images}
                onChange={urls => setSecForm(p => ({ ...p, images: urls }))} max={10} />
            </div>
            <BilingualInput label="Button Text (CTA)" value={secForm.button_text} valueBn={secForm.button_text_bn}
              onChange={v => setSecForm(p => ({ ...p, button_text: v }))}
              onChangeBn={v => setSecForm(p => ({ ...p, button_text_bn: v }))} />
            <div>
              <Label>Button Path</Label>
              <Input value={secForm.button_path} onChange={e => setSecForm(p => ({ ...p, button_path: e.target.value }))} placeholder="/register" />
            </div>
            <div>
              <Label>Sort Order</Label>
              <Input type="number" value={secForm.sort_order} onChange={e => setSecForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} />
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={secForm.is_featured} onCheckedChange={v => setSecForm(p => ({ ...p, is_featured: v }))} />
              <Label>Featured (Hero Section)</Label>
            </div>
            <DialogFooter>
              <Button type="submit" disabled={saveSec.isPending}>{saveSec.isPending ? "Saving..." : "Save"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
