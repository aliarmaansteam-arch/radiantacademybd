import { motion } from "framer-motion";
import { Receipt, Award, Bell, GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { studentProfile, studentFees, examResults, notices } from "@/lib/mock-data";

export default function StudentDashboard() {
  const dueFees = studentFees.filter(f => f.status === "due" || f.status === "overdue").reduce((s, f) => s + f.amount, 0);
  const activeNotices = notices.filter(n => n.is_active).length;

  const stats = [
    { label: "Due Fees", value: `৳${dueFees.toLocaleString()}`, icon: Receipt, color: "text-warning" },
    { label: "Exam Results", value: examResults.length.toString(), icon: Award, color: "text-success" },
    { label: "Active Notices", value: activeNotices.toString(), icon: Bell, color: "text-info" },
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
                <h1 className="text-xl font-bold text-primary-foreground">Welcome back, {studentProfile.full_name}!</h1>
                <p className="text-primary-foreground/80 text-sm">Student ID: {studentProfile.student_id}</p>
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
                  <p className="text-2xl font-bold">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
