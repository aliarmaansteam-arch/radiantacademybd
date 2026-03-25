import { motion } from "framer-motion";
import { BookOpen, Users, Award, Target, GraduationCap, Heart } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function AboutPage() {
  const values = [
    { icon: BookOpen, title: "Academic Excellence", description: "We maintain the highest academic standards with a comprehensive curriculum." },
    { icon: Users, title: "Inclusive Community", description: "Every student is valued and supported in their unique learning journey." },
    { icon: Award, title: "Holistic Development", description: "Beyond academics, we nurture character, creativity, and leadership." },
    { icon: Target, title: "Future-Ready", description: "Our programs prepare students for the challenges of tomorrow." },
    { icon: GraduationCap, title: "Expert Faculty", description: "Our teachers are passionate educators with extensive experience." },
    { icon: Heart, title: "Student Welfare", description: "The wellbeing and happiness of our students is our top priority." },
  ];

  return (
    <div>
      <section className="section-padding bg-gradient-to-b from-primary/5 to-background">
        <div className="container mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">About Radiant Academy</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg leading-relaxed">
              Established over 15 years ago, Radiant Academy has been a beacon of educational excellence in Bangladesh, shaping the leaders and innovators of tomorrow.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="section-padding">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-16">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <h2 className="font-display text-3xl font-bold mb-4">Our Mission</h2>
              <p className="text-muted-foreground leading-relaxed mb-4">
                To provide world-class education that empowers students with knowledge, skills, and values necessary to excel in an ever-changing world. We believe every student has the potential to achieve greatness.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Our mission is deeply rooted in the belief that education is the most powerful tool for transforming lives and communities. We are committed to fostering a love of learning that lasts a lifetime.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl h-64 flex items-center justify-center"
            >
              <GraduationCap className="h-24 w-24 text-primary/30" />
            </motion.div>
          </div>

          <h2 className="font-display text-3xl font-bold text-center mb-10">Our Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {values.map((val, i) => (
              <motion.div
                key={val.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="card-hover h-full">
                  <CardContent className="p-6">
                    <val.icon className="h-10 w-10 text-primary mb-4" />
                    <h3 className="font-semibold text-lg mb-2">{val.title}</h3>
                    <p className="text-sm text-muted-foreground">{val.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
