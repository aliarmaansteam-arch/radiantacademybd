import { FileText, Video, ExternalLink, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const typeIcon = (type: string) => {
  switch (type) {
    case "video": return <Video className="h-4 w-4" />;
    default: return <FileText className="h-4 w-4" />;
  }
};

export default function StudentMaterials() {
  const { data: materials, isLoading } = useQuery({
    queryKey: ["study_materials"],
    queryFn: async () => {
      const { data } = await supabase.from("study_materials").select("*").order("uploaded_at", { ascending: false });
      return data || [];
    },
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if ((materials || []).length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          No study materials available yet.
        </CardContent>
      </Card>
    );
  }

  const grouped = (materials || []).reduce<Record<string, any[]>>((acc, m: any) => {
    const key = m.course_name || "General";
    (acc[key] = acc[key] || []).push(m);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([course, items]) => (
        <Card key={course}>
          <CardHeader><CardTitle>{course}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {items.map((m: any) => (
              <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-primary/10 text-primary">{typeIcon(m.type)}</div>
                  <div>
                    <p className="font-medium text-sm">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{m.uploaded_at?.split("T")[0]}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{(m.type || "pdf").toUpperCase()}</Badge>
                  {m.url && (
                    <Button variant="ghost" size="icon" asChild>
                      <a href={m.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" /></a>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
