import { Bell, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { notices } from "@/lib/mock-data";

export default function StudentNotices() {
  return (
    <div className="space-y-4">
      {notices.filter(n => n.is_active).map(notice => (
        <Card key={notice.id} className="card-hover">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-info/10 text-info mt-0.5">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-semibold">{notice.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{notice.content}</p>
                  <p className="text-xs text-muted-foreground mt-2">{notice.date}</p>
                </div>
              </div>
              {notice.attachment_url && (
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-1" /> Download
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
