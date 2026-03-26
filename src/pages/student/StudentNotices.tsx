import { Bell, Download, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

export default function StudentNotices() {
  const { language, t } = useLanguage();
  const bn = language === "bn";

  const { data: notices, isLoading } = useQuery({
    queryKey: ["notices"],
    queryFn: async () => {
      const { data } = await supabase.from("notices").select("*").order("date", { ascending: false });
      return data || [];
    },
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if ((notices || []).length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          {bn ? "এই মুহূর্তে কোনো নোটিশ নেই।" : "No notices at this time."}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {(notices || []).map((notice: any) => (
        <Card key={notice.id} className="card-hover">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-info/10 text-info mt-0.5">
                  <Bell className="h-4 w-4" />
                </div>
                <div>
                  <h3 className={`font-semibold ${bn ? "font-bangla" : ""}`}>{t(notice.title, notice.title_bn)}</h3>
                  <p className={`text-sm text-muted-foreground mt-1 ${bn ? "font-bangla" : ""}`}>{t(notice.content, notice.content_bn)}</p>
                  <p className="text-xs text-muted-foreground mt-2">{notice.date}</p>
                </div>
              </div>
              {notice.attachment_url && (
                <Button variant="outline" size="sm" asChild>
                  <a href={notice.attachment_url} target="_blank" rel="noopener noreferrer">
                    <Download className="h-4 w-4 mr-1" /> {bn ? "ডাউনলোড" : "Download"}
                  </a>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
