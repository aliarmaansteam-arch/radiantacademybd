import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowRight, BookOpen, Users, Award, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { siteSettings, landingSections, courses, courseCategories, adminMessages } from "@/lib/mock-data";
import heroCampus from "@/assets/hero-campus.jpg";
import principalImg from "@/assets/principal.jpg";
import vicePrincipalImg from "@/assets/vice-principal.jpg";

const authorImages: Record<string, string> = {
  "1": principalImg,
  "2": vicePrincipalImg,
};

export default function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const hero = landingSections.find(s => s.is_featured);

  const filteredCourses = courses.filter(c => {
    const matchCategory = selectedCategory === "All" || c.category === selectedCategory;
    const matchSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[600px] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroCampus} alt="Campus" className="w-full h-full object-cover" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/80 to-foreground/40" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <h1 className="font-display text-4xl md:text-6xl font-bold text-primary-foreground mb-4 leading-tight">
              {hero?.title || siteSettings.welcome_title}
            </h1>
            <p className="text-primary-foreground/80 text-lg md:text-xl mb-8 leading-relaxed">
              {hero?.content || siteSettings.welcome_subtitle}
            </p>
            {hero?.button_text && (
              <Button size="lg" asChild className="text-base px-8">
                <Link to={hero.button_path}>
                  {hero.button_text} <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="section-padding bg-card border-b border-border">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Users, label: "Students", value: "1,200+" },
              { icon: BookOpen, label: "Courses", value: "24" },
              { icon: Award, label: "Teachers", value: "68" },
              { icon: Clock, label: "Years", value: "15+" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <stat.icon className="h-8 w-8 mx-auto mb-2 text-primary" />
                <div className="text-2xl md:text-3xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Courses */}
      <section id="courses" className="section-padding">
        <div className="container mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">Our Courses</h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              Explore our diverse range of courses designed to prepare students for academic excellence.
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
            <div className="flex gap-2 flex-wrap justify-center">
              {courseCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`nav-pill ${selectedCategory === cat ? "nav-pill-active" : ""}`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full sm:w-64 ml-auto">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search courses..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course, i) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="card-hover h-full">
                  <div className="h-40 bg-gradient-to-br from-primary/20 to-accent/20 rounded-t-xl flex items-center justify-center">
                    <BookOpen className="h-12 w-12 text-primary/50" />
                  </div>
                  <CardContent className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="secondary">{course.category}</Badge>
                      <span className="text-xs text-muted-foreground">{course.duration}</span>
                    </div>
                    <h3 className="font-semibold text-lg mb-1">{course.title}</h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{course.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{course.instructor}</span>
                      <span className="font-semibold text-primary">৳{course.fee.toLocaleString()}</span>
                    </div>
                    <Button variant="outline" size="sm" className="w-full mt-3" asChild>
                      <Link to={`/courses/${course.id}`}>View Details</Link>
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Messages */}
      <section className="section-padding bg-card">
        <div className="container mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-10">
            Messages from Our Team
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {adminMessages.filter(m => m.is_published).map((msg, i) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="card-hover text-center p-8">
                  <div className="mb-4">
                    <img
                      src={authorImages[msg.id] || ""}
                      alt={msg.author_name}
                      className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-primary/20"
                      loading="lazy"
                      width={96}
                      height={96}
                    />
                  </div>
                  <h3 className="font-semibold text-lg">{msg.author_name}</h3>
                  <p className="text-sm text-muted-foreground">{msg.role} · {msg.pronouns}</p>
                  <h4 className="font-display text-lg font-medium mt-4 mb-2">{msg.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">{msg.content}</p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
