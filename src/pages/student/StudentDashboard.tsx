import { motion } from "framer-motion";
import { Receipt, Award, Bell, GraduationCap, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function StudentDashboard() {
  const { data: profile, isLoading } = useQuery({
    queryKey: ["student_profile"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      return data;
    },
  });

  const { data: feeStats } = useQuery({
    queryKey: ["student_fee_stats"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return { due: 0 };
      const { data } = await supabase.from("tuition_fees").select("amount, status").eq("student_id", user.id);
      const due = (data || []).filter(f => f.status === "due" || f.status === "overdue").reduce((s, f) => s + Number(f.amount), 0);
      return { due };
    },
  });

  const { data: resultCount } = useQuery({
    queryKey: ["student_result_count"],
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return 0;
      const { count } = await supabase.from("exam_results").select("*", { count: "exact", head: true }).eq("student_id", user.id);
      return count || 0;
    },
  });

  const { data: noticeCount } = useQuery({
    queryKey: ["student_notice_count"],
    queryFn: async () => {
      const { count } = await supabase.from("notices").select("*", { count: "exact", head: true });
      return count || 0;
    },
  });

  if (isLoading) {
    return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const stats = [
    { label: "Due Fees", value: `৳${(feeStats?.due || 0).toLocaleString()}`, icon: Receipt, color: "text-warning" },
    { label: "Exam Results", value: (resultCount || 0).toString(), icon: Award, color: "text-success" },
    { label: "Active Notices", value: (noticeCount || 0).toString(), icon: Bell, color: "text-info" },
  ];

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-gradient-to-r from-primary to-accent">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary-foreground/20">
                <GraduationCap className="h-8 w-8 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-primary-foreground">Welcome back, {profile?.full_name || "Student"}!</h1>
                <p className="text-primary-foreground/80 text-sm">Student ID: {profile?.student_id || "—"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card className="card-hover">
              <CardContent className="p-5 flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-normal font-serif">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
