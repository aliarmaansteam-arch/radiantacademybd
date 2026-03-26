import { useState, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2, ChevronDown, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BilingualInput } from "@/components/BilingualInput";
import { cn } from "@/lib/utils";

interface Category {
  id: string;
  name: string;
  name_bn: string | null;
  sort_order: number;
  parent_id: string | null;
  created_at: string;
}

interface TreeNode extends Category {
  children: TreeNode[];
}

const empty = { name: "", name_bn: "", sort_order: 0, parent_ids: [] as string[] };

function buildTree(items: Category[]): TreeNode[] {
  const map = new Map<string, TreeNode>();
  const roots: TreeNode[] = [];

  items.forEach(item => map.set(item.id, { ...item, children: [] }));

  items.forEach(item => {
    const node = map.get(item.id)!;
    if (item.parent_id && map.has(item.parent_id)) {
      map.get(item.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortFn = (a: TreeNode, b: TreeNode) => a.sort_order - b.sort_order;
  roots.sort(sortFn);
  const sortChildren = (nodes: TreeNode[]) => {
    nodes.forEach(n => {
      n.children.sort(sortFn);
      sortChildren(n.children);
    });
  };
  sortChildren(roots);
  return roots;
}

function flattenTree(nodes: TreeNode[], depth = 0): { node: TreeNode; depth: number }[] {
  const result: { node: TreeNode; depth: number }[] = [];
  nodes.forEach(n => {
    result.push({ node: n, depth });
    if (n.children.length > 0) {
      result.push(...flattenTree(n.children, depth + 1));
    }
  });
  return result;
}

export default function AdminCourseCategories() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(empty);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["course_categories"],
    queryFn: async () => {
      const { data } = await supabase.from("course_categories").select("*").order("sort_order");
      return (data || []) as Category[];
    },
  });

  const tree = useMemo(() => buildTree(items), [items]);
  const parentCategories = items.filter(c => !c.parent_id);

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const save = useMutation({
    mutationFn: async () => {
      if (editing) {
        const payload = { name: form.name, name_bn: form.name_bn, sort_order: form.sort_order, parent_id: (form.parent_ids || [])[0] || null };
        const { error } = await supabase.from("course_categories").update(payload as any).eq("id", editing.id);
        if (error) throw error;
      } else {
        const parents = (form.parent_ids || []).length > 0 ? form.parent_ids : [null];
        const rows = parents.map(pid => ({ name: form.name, name_bn: form.name_bn, sort_order: form.sort_order, parent_id: pid }));
        const { error } = await supabase.from("course_categories").insert(rows as any);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["course_categories"] });
      setOpen(false);
      toast({ title: "Saved" });
    },
    onError: (e: any) => toast({ title: "Error", description: e.message, variant: "destructive" }),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("course_categories").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["course_categories"] });
      toast({ title: "Deleted" });
    },
  });

  const openNew = () => { setEditing(null); setForm(empty); setOpen(true); };
  const openEdit = (item: Category) => {
    setEditing(item);
    setForm({ name: item.name, name_bn: item.name_bn || "", sort_order: item.sort_order, parent_ids: item.parent_id ? [item.parent_id] : [] });
    setOpen(true);
  };

  const toggleParent = (id: string) => {
    setForm(p => ({
      ...p,
      parent_ids: (p.parent_ids || []).includes(id)
        ? (p.parent_ids || []).filter(x => x !== id)
        : [...(p.parent_ids || []), id]
    }));
  };

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  // Build visible rows: only show children of expanded parents
  const visibleRows: { node: TreeNode; depth: number }[] = [];
  const addVisible = (nodes: TreeNode[], depth: number) => {
    nodes.forEach(n => {
      visibleRows.push({ node: n, depth });
      if (n.children.length > 0 && expanded.has(n.id)) {
        addVisible(n.children, depth + 1);
      }
    });
  };
  addVisible(tree, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold">Course Categories</h1>
          <p className="text-sm text-muted-foreground">Manage course categories and subcategories</p>
        </div>
        <Button onClick={openNew}><Plus className="h-4 w-4 mr-2" />Add Category</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {items.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">No categories yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Name (বাংলা)</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Sort Order</TableHead>
                  <TableHead className="w-24">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visibleRows.map(({ node, depth }) => {
                  const hasChildren = node.children.length > 0;
                  const isExpanded = expanded.has(node.id);
                  const parentName = node.parent_id
                    ? items.find(c => c.id === node.parent_id)?.name
                    : null;

                  return (
                    <TableRow key={node.id} className={cn(depth > 0 && "bg-muted/30")}>
                      <TableCell className="font-medium">
                        <div className="flex items-center" style={{ paddingLeft: `${depth * 1.5}rem` }}>
                          {hasChildren ? (
                            <button
                              onClick={() => toggleExpand(node.id)}
                              className="mr-2 p-0.5 rounded hover:bg-accent transition-colors"
                              aria-expanded={isExpanded}
                              aria-label={isExpanded ? "Collapse" : "Expand"}
                            >
                              {isExpanded
                                ? <ChevronDown className="h-4 w-4 text-muted-foreground" />
                                : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                            </button>
                          ) : (
                            <span className="mr-2 w-5 inline-flex justify-center text-muted-foreground">└</span>
                          )}
                          {node.name}
                        </div>
                      </TableCell>
                      <TableCell className="font-bangla">{node.name_bn || "—"}</TableCell>
                      <TableCell>
                        {parentName ? (
                          <Badge variant="outline">Sub of {parentName}</Badge>
                        ) : (
                          <Badge variant="secondary">Parent{hasChildren ? ` (${node.children.length})` : ""}</Badge>
                        )}
                      </TableCell>
                      <TableCell>{node.sort_order}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(node)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" onClick={() => del.mutate(node.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit" : "Add"} Category</DialogTitle></DialogHeader>
          <form onSubmit={e => { e.preventDefault(); save.mutate(); }} className="space-y-4">
            <BilingualInput label="Name" value={form.name} valueBn={form.name_bn} onChange={v => setForm(p => ({ ...p, name: v }))} onChangeBn={v => setForm(p => ({ ...p, name_bn: v }))} required />
            <div>
              <Label>Parent Categories {editing ? "(single)" : "(select multiple, or none for top-level)"}</Label>
              {editing ? (
                <Select value={(form.parent_ids || [])[0] || "__none__"} onValueChange={v => setForm(p => ({ ...p, parent_ids: v === "__none__" ? [] : [v] }))}>
                  <SelectTrigger><SelectValue placeholder="None (top-level)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">None (top-level)</SelectItem>
                    {parentCategories.filter(c => c.id !== editing?.id).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              ) : (
                <div className="grid grid-cols-2 gap-2 mt-2 max-h-40 overflow-y-auto border rounded-md p-2">
                  {parentCategories.map(c => (
                    <label key={c.id} className="flex items-center gap-2 cursor-pointer text-sm">
                      <input type="checkbox" checked={(form.parent_ids || []).includes(c.id)} onChange={() => toggleParent(c.id)} className="rounded border-border" />
                      {c.name}
                    </label>
                  ))}
                  {parentCategories.length === 0 && <p className="text-xs text-muted-foreground col-span-2">No parent categories yet. Leave empty for top-level.</p>}
                </div>
              )}
            </div>
            <div><Label>Sort Order</Label><Input type="number" value={form.sort_order} onChange={e => setForm(p => ({ ...p, sort_order: parseInt(e.target.value) || 0 }))} /></div>
            <DialogFooter><Button type="submit" disabled={save.isPending}>{save.isPending ? "Saving..." : "Save"}</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
