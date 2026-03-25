import { motion } from "framer-motion";
import { Users, GraduationCap, BookOpen, DollarSign, TrendingUp, Receipt, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export default function AdminDashboard() {
  const { data: studentCount, isLoading: l1 } = useQuery({
    queryKey: ["admin_stat_students"],
    queryFn: async () => {
      const { count } = await supabase.from("profiles").select("*", { count: "exact", head: true });
      return count || 0;
    },
  });

  const { data: teacherCount, isLoading: l2 } = useQuery({
    queryKey: ["admin_stat_teachers"],
    queryFn: async () => {
      const { count } = await supabase.from("teachers").select("*", { count: "exact", head: true });
      return count || 0;
    },
  });

  const { data: courseCount, isLoading: l3 } = useQuery({
    queryKey: ["admin_stat_courses"],
    queryFn: async () => {
      const { count } = await supabase.from("courses").select("*", { count: "exact", head: true });
      return count || 0;
    },
  });

  const { data: enrollmentCount } = useQuery({
    queryKey: ["admin_stat_enrollments"],
    queryFn: async () => {
      const { count } = await supabase.from("enrollments").select("*", { count: "exact", head: true });
      return count || 0;
    },
  });

  const { data: noticeCount } = useQuery({
    queryKey: ["admin_stat_notices"],
    queryFn: async () => {
      const { count } = await supabase.from("notices").select("*", { count: "exact", head: true });
      return count || 0;
    },
  });

  const { data: enquiryCount } = useQuery({
    queryKey: ["admin_stat_enquiries"],
    queryFn: async () => {
      const { count } = await supabase.from("enquiries").select("*", { count: "exact", head: true });
      return count || 0;
    },
  });

  const isLoading = l1 || l2 || l3;

  const stats = [
    { label: "Total Students", value: studentCount?.toLocaleString() || "0", icon: Users, color: "text-primary" },
    { label: "Total Teachers", value: teacherCount?.toString() || "0", icon: GraduationCap, color: "text-accent" },
    { label: "Active Courses", value: courseCount?.toString() || "0", icon: BookOpen, color: "text-success" },
    { label: "Enrollments", value: enrollmentCount?.toLocaleString() || "0", icon: TrendingUp, color: "text-info" },
    { label: "Active Notices", value: noticeCount?.toString() || "0", icon: Receipt, color: "text-warning" },
    { label: "Enquiries", value: enquiryCount?.toString() || "0", icon: DollarSign, color: "text-destructive" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground">Welcome to the admin panel</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {stats.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="card-hover">
                <CardContent className="p-5 flex items-center gap-4">
                  <div className={`p-3 rounded-lg bg-muted ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">
          <p>Charts and analytics will populate as data is added to the system.</p>
        </CardContent>
      </Card>
    </div>
  );
}
