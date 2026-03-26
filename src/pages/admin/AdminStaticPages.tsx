import { useState, useRef, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2, Loader2, Upload, Image as ImageIcon, Crop, X, Type, LayoutGrid, Heading, FileText, ImagePlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ImageCropper } from "@/components/ui/image-cropper";

type ContentBlock = {
  id: string;
  type: "text" | "image" | "text_image" | "gallery" | "heading" | "subtitle" | "logo";
  text?: string;
  text_bn?: string;
  title?: string;
  title_bn?: string;
  imageUrl?: string;
  imagePosition?: "left" | "right";
  images?: string[];
  headingLevel?: "h1" | "h2" | "h3";
  alignment?: "left" | "center" | "right";
};

const empty = { title: "", slug: "", is_published: false };

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

function parseContent(content: string | null): ContentBlock[] {
  if (!content) return [];
  try {
    const parsed = JSON.parse(content);
    if (Array.isArray(parsed)) return parsed;
  } catch {}
  // Legacy plain text → single text block
  return content ? [{ id: generateId(), type: "text", text: content }] : [];
}

function serializeContent(blocks: ContentBlock[]): string {
  return JSON.stringify(blocks);
}

export default function AdminStaticPages() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState(empty);
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropImage, setCropImage] = useState("");
  const [cropBlockId, setCropBlockId] = useState("");
  const [cropImageIndex, setCropImageIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);

  const { data: items, isLoading } = useQuery({
    queryKey: ["static_pages"],
    queryFn: async () => {
      const { data } = await supabase.from("static_pages").select("*").order("title");
      return data || [];
    },
  });

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form,
        content: serializeContent(blocks),
        updated_at: new Date().toISOString(),
      };
      if (editing) {
        const { error } = await supabase.from("static_pages").update(payload).eq("id", editing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("static_pages").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["static_pages"] });
      setOpen(false);
      toast({ title: "Saved" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("static_pages").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["static_pages"] });
      toast({ title: "Deleted" });
    },
  });

  const openNew = () => {
    setEditing(null);
    setForm(empty);
    setBlocks([]);
    setOpen(true);
  };

  const openEdit = (item: any) => {
    setEditing(item);
    setForm({ title: item.title, slug: item.slug, is_published: item.is_published, title_bn: item.title_bn || "" } as any);
    setBlocks(parseContent(item.content));
    setOpen(true);
  };

  const addBlock = (type: ContentBlock["type"]) => {
    const block: ContentBlock = { id: generateId(), type };
    if (type === "text") block.text = "";
    if (type === "image") block.imageUrl = "";
    if (type === "text_image") {
      block.text = "";
      block.imageUrl = "";
      block.imagePosition = "right";
    }
    if (type === "gallery") block.images = [];
    if (type === "heading") { block.text = ""; block.headingLevel = "h2"; block.alignment = "center"; }
    if (type === "subtitle") { block.text = ""; block.alignment = "center"; }
    if (type === "logo") { block.imageUrl = ""; block.alignment = "center"; }
    setBlocks(prev => [...prev, block]);
  };

  const updateBlock = (id: string, updates: Partial<ContentBlock>) => {
    setBlocks(prev => prev.map(b => (b.id === id ? { ...b, ...updates } : b)));
  };

  const removeBlock = (id: string) => {
    setBlocks(prev => prev.filter(b => b.id !== id));
  };

  const moveBlock = (id: string, dir: -1 | 1) => {
    setBlocks(prev => {
      const idx = prev.findIndex(b => b.id === id);
      if ((dir === -1 && idx === 0) || (dir === 1 && idx === prev.length - 1)) return prev;
      const copy = [...prev];
      [copy[idx], copy[idx + dir]] = [copy[idx + dir], copy[idx]];
      return copy;
    });
  };

  const uploadImage = useCallback(async (file: File): Promise<string> => {
    const ext = file.name.split(".").pop() || "jpg";
    const path = `pages/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("course-images").upload(path, file, { upsert: true });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage.from("course-images").getPublicUrl(path);
    return publicUrl;
  }, []);

  const handleImageUpload = async (blockId: string, file: File, galleryIdx?: number) => {
    setUploadingBlockId(blockId);
    try {
      const url = await uploadImage(file);
      if (galleryIdx !== undefined) {
        setBlocks(prev => prev.map(b => {
          if (b.id !== blockId) return b;
          const imgs = [...(b.images || [])];
          imgs[galleryIdx] = url;
          return { ...b, images: imgs };
        }));
      } else {
        updateBlock(blockId, { imageUrl: url });
      }
    } catch (e: any) {
      toast({ title: "Upload failed", description: e.message, variant: "destructive" });
    }
    setUploadingBlockId(null);
  };

  const handleDrop = (e: React.DragEvent, blockId: string, galleryIdx?: number) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      handleImageUpload(blockId, file, galleryIdx);
    }
  };

  const openCropper = (blockId: string, imageUrl: string, galleryIdx?: number) => {
    setCropBlockId(blockId);
    setCropImage(imageUrl);
    setCropImageIndex(galleryIdx ?? null);
    setCropperOpen(true);
  };

  const handleCropComplete = async (blob: Blob) => {
    const file = new File([blob], `cropped-${Date.now()}.jpg`, { type: "image/jpeg" });
    await handleImageUpload(cropBlockId, file, cropImageIndex ?? undefined);
  };

  const ImageUploadZone = ({ blockId, currentUrl, galleryIdx }: { blockId: string; currentUrl?: string; galleryIdx?: number }) => (
    <div className="space-y-2">
      {currentUrl ? (
        <div className="relative inline-block">
          <img src={currentUrl} alt="" className="h-32 rounded-lg object-cover border border-border" />
          <div className="absolute top-1 right-1 flex gap-1">
            <button type="button" onClick={() => openCropper(blockId, currentUrl, galleryIdx)} className="bg-secondary text-secondary-foreground rounded-full p-1 hover:opacity-80">
              <Crop className="h-3 w-3" />
            </button>
            <button type="button" onClick={() => {
              if (galleryIdx !== undefined) {
                setBlocks(prev => prev.map(b => {
                  if (b.id !== blockId) return b;
                  const imgs = (b.images || []).filter((_, i) => i !== galleryIdx);
                  return { ...b, images: imgs };
                }));
              } else {
                updateBlock(blockId, { imageUrl: "" });
              }
            }} className="bg-destructive text-destructive-foreground rounded-full p-1 hover:opacity-80">
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={e => e.preventDefault()}
          onDrop={e => handleDrop(e, blockId, galleryIdx)}
          onClick={() => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = "image/*";
            input.onchange = (ev: any) => {
              const file = ev.target.files?.[0];
              if (file) handleImageUpload(blockId, file, galleryIdx);
            };
            input.click();
          }}
          className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-colors"
        >
          {uploadingBlockId === blockId ? (
            <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
          ) : (
            <>
              <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
              <p className="text-xs text-muted-foreground">Drag & drop or click</p>
            </>
          )}
        </div>
      )}
    </div>
  );

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Static Pages</h1>
          <p className="text-sm text-muted-foreground">Manage CMS-driven pages with rich content</p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add New</Button>
      </div>

      <Card><CardContent className="p-0">
        {(items || []).length === 0 ? (
          <p className="text-center text-muted-foreground py-12">No static pages yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-24">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(items || []).map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.title}</TableCell>
                  <TableCell className="text-muted-foreground">/pages/{item.slug}</TableCell>
                  <TableCell>
                    {item.is_published ? <Badge>Published</Badge> : <Badge variant="secondary">Draft</Badge>}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(item)}><Pencil className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => del.mutate(item.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent></Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Page</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><Label>Title</Label><Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} required /></div>
              <div><Label>Title (বাংলা)</Label><Input value={(form as any).title_bn || ""} onChange={e => setForm(p => ({ ...p, title_bn: e.target.value } as any))} className="font-bangla" placeholder="শিরোনাম" /></div>
            </div>
            <div>
              <Label>Slug / URL</Label><Input value={form.slug} onChange={e => setForm(p => ({ ...p, slug: e.target.value }))} required placeholder="my-page" />
              <p className="text-xs text-muted-foreground mt-1">Page URL: /pages/{form.slug || "..."}</p>
            </div>

            {/* Content Blocks */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Content Blocks</Label>
                <div className="flex gap-2 flex-wrap">
                  <Button type="button" size="sm" variant="outline" onClick={() => addBlock("heading")}><Heading className="h-3 w-3 mr-1" />Heading</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => addBlock("subtitle")}><FileText className="h-3 w-3 mr-1" />Subtitle</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => addBlock("text")}><Type className="h-3 w-3 mr-1" />Text</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => addBlock("image")}><ImageIcon className="h-3 w-3 mr-1" />Image</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => addBlock("logo")}><ImagePlus className="h-3 w-3 mr-1" />Logo</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => addBlock("text_image")}><LayoutGrid className="h-3 w-3 mr-1" />Text + Image</Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => addBlock("gallery")}><LayoutGrid className="h-3 w-3 mr-1" />Gallery</Button>
                </div>
              </div>

              {blocks.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-6 border border-dashed rounded-lg">
                  No content blocks yet. Add blocks above to build your page.
                </p>
              )}

              {blocks.map((block, idx) => (
                <Card key={block.id} className="relative">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="capitalize">{block.type.replace("_", " + ")}</Badge>
                      <div className="flex gap-1">
                        {idx > 0 && <Button type="button" size="sm" variant="ghost" onClick={() => moveBlock(block.id, -1)}>↑</Button>}
                        {idx < blocks.length - 1 && <Button type="button" size="sm" variant="ghost" onClick={() => moveBlock(block.id, 1)}>↓</Button>}
                        <Button type="button" size="sm" variant="ghost" onClick={() => removeBlock(block.id)}><X className="h-4 w-4 text-destructive" /></Button>
                      </div>
                    </div>

                    {block.type === "heading" && (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <Label>Heading Text</Label>
                            <Input value={block.text || ""} onChange={e => updateBlock(block.id, { text: e.target.value })} placeholder="Enter heading..." />
                          </div>
                          <div>
                            <Label>Level</Label>
                            <Select value={block.headingLevel || "h2"} onValueChange={v => updateBlock(block.id, { headingLevel: v as "h1" | "h2" | "h3" })}>
                              <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="h1">H1</SelectItem>
                                <SelectItem value="h2">H2</SelectItem>
                                <SelectItem value="h3">H3</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label>Align</Label>
                            <Select value={block.alignment || "center"} onValueChange={v => updateBlock(block.id, { alignment: v as "left" | "center" | "right" })}>
                              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="left">Left</SelectItem>
                                <SelectItem value="center">Center</SelectItem>
                                <SelectItem value="right">Right</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label>Heading Text (বাংলা)</Label>
                          <Input value={block.text_bn || ""} onChange={e => updateBlock(block.id, { text_bn: e.target.value })} placeholder="শিরোনাম লিখুন..." className="font-bangla" />
                        </div>
                      </div>
                    )}

                    {block.type === "subtitle" && (
                      <div className="space-y-2">
                        <div className="flex gap-2">
                          <div className="flex-1">
                            <Label>Subtitle Text</Label>
                            <Input value={block.text || ""} onChange={e => updateBlock(block.id, { text: e.target.value })} placeholder="Enter subtitle..." />
                          </div>
                          <div>
                            <Label>Align</Label>
                            <Select value={block.alignment || "center"} onValueChange={v => updateBlock(block.id, { alignment: v as "left" | "center" | "right" })}>
                              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="left">Left</SelectItem>
                                <SelectItem value="center">Center</SelectItem>
                                <SelectItem value="right">Right</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div>
                          <Label>Subtitle Text (বাংলা)</Label>
                          <Input value={block.text_bn || ""} onChange={e => updateBlock(block.id, { text_bn: e.target.value })} placeholder="সাবটাইটেল লিখুন..." className="font-bangla" />
                        </div>
                      </div>
                    )}

                    {block.type === "logo" && (
                      <div className="space-y-2">
                        <div className="flex gap-2 items-end">
                          <div className="flex-1">
                            <Label>Logo Image</Label>
                            <ImageUploadZone blockId={block.id} currentUrl={block.imageUrl} />
                          </div>
                          <div>
                            <Label>Align</Label>
                            <Select value={block.alignment || "center"} onValueChange={v => updateBlock(block.id, { alignment: v as "left" | "center" | "right" })}>
                              <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="left">Left</SelectItem>
                                <SelectItem value="center">Center</SelectItem>
                                <SelectItem value="right">Right</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    )}

                    {(block.type === "text" || block.type === "text_image") && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label>Block Title (optional)</Label>
                            <Input value={block.title || ""} onChange={e => updateBlock(block.id, { title: e.target.value })} placeholder="Enter block title..." />
                          </div>
                          <div>
                            <Label>Block Title (বাংলা)</Label>
                            <Input value={block.title_bn || ""} onChange={e => updateBlock(block.id, { title_bn: e.target.value })} placeholder="ব্লক শিরোনাম..." className="font-bangla" />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <Label>Text</Label>
                            <Textarea value={block.text || ""} onChange={e => updateBlock(block.id, { text: e.target.value })} rows={4} />
                          </div>
                          <div>
                            <Label>Text (বাংলা)</Label>
                            <Textarea value={block.text_bn || ""} onChange={e => updateBlock(block.id, { text_bn: e.target.value })} rows={4} className="font-bangla" placeholder="বাংলায় লিখুন..." />
                          </div>
                        </div>
                      </div>
                    )}

                    {(block.type === "image" || block.type === "text_image") && (
                      <div>
                        <Label>Image</Label>
                        {block.type === "text_image" && (
                          <Select value={block.imagePosition || "right"} onValueChange={v => updateBlock(block.id, { imagePosition: v as "left" | "right" })}>
                            <SelectTrigger className="w-40 mb-2"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="left">Image Left</SelectItem>
                              <SelectItem value="right">Image Right</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                        <ImageUploadZone blockId={block.id} currentUrl={block.imageUrl} />
                      </div>
                    )}

                    {block.type === "gallery" && (
                      <div>
                        <Label>Gallery Images</Label>
                        <div className="grid grid-cols-3 gap-2 mt-2">
                          {(block.images || []).map((img, gIdx) => (
                            <ImageUploadZone key={gIdx} blockId={block.id} currentUrl={img} galleryIdx={gIdx} />
                          ))}
                          <div
                            onDragOver={e => e.preventDefault()}
                            onDrop={e => {
                              e.preventDefault();
                              const file = e.dataTransfer.files?.[0];
                              if (file && file.type.startsWith("image/")) {
                                const newIdx = (block.images || []).length;
                                setBlocks(prev => prev.map(b => b.id === block.id ? { ...b, images: [...(b.images || []), ""] } : b));
                                handleImageUpload(block.id, file, newIdx);
                              }
                            }}
                            onClick={() => {
                              const input = document.createElement("input");
                              input.type = "file";
                              input.accept = "image/*";
                              input.onchange = (ev: any) => {
                                const file = ev.target.files?.[0];
                                if (file) {
                                  const newIdx = (block.images || []).length;
                                  setBlocks(prev => prev.map(b => b.id === block.id ? { ...b, images: [...(b.images || []), ""] } : b));
                                  handleImageUpload(block.id, file, newIdx);
                                }
                              };
                              input.click();
                            }}
                            className="border-2 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 min-h-[80px] flex items-center justify-center"
                          >
                            <Plus className="h-5 w-5 text-muted-foreground" />
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Switch checked={form.is_published} onCheckedChange={v => setForm(p => ({ ...p, is_published: v }))} />
              <Label>Published</Label>
            </div>

            <DialogFooter>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ImageCropper
        open={cropperOpen}
        onOpenChange={setCropperOpen}
        imageSrc={cropImage}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
}
