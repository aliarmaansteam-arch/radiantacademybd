import { FileText, Video, ExternalLink } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { studyMaterials } from "@/lib/mock-data";

const typeIcon = (type: string) => {
  switch (type) {
    case "video": return <Video className="h-4 w-4" />;
    default: return <FileText className="h-4 w-4" />;
  }
};

export default function StudentMaterials() {
  const grouped = studyMaterials.reduce<Record<string, typeof studyMaterials>>((acc, m) => {
    (acc[m.course] = acc[m.course] || []).push(m);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([course, materials]) => (
        <Card key={course}>
          <CardHeader><CardTitle>{course}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {materials.map(m => (
              <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded bg-primary/10 text-primary">{typeIcon(m.type)}</div>
                  <div>
                    <p className="font-medium text-sm">{m.title}</p>
                    <p className="text-xs text-muted-foreground">{m.uploaded_at}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{m.type.toUpperCase()}</Badge>
                  <Button variant="ghost" size="icon"><ExternalLink className="h-4 w-4" /></Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
