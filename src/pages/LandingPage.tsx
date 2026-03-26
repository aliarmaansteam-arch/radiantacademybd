import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowRight, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { HeroCarousel } from "@/components/HeroCarousel";

function parseImages(imageUrl: string | null): string[] {
  if (!imageUrl) return [];
  try {
    const parsed = JSON.parse(imageUrl);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    if (imageUrl.startsWith("http")) return [imageUrl];
  }
  return [];
}

export default function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: siteSettings } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*").limit(1).single();
      return data;
    },
  });

  const { data: landingSections } = useQuery({
    queryKey: ["landing_sections"],
    queryFn: async () => {
      const { data } = await supabase.from("landing_sections").select("*").order("sort_order");
      return data || [];
    },
  });

  const { data: courses, isLoading: coursesLoading } = useQuery({
    queryKey: ["courses"],
    queryFn: async () => {
      const { data } = await supabase.from("courses").select("*, course_categories(name)").order("title");
      return data || [];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["course_categories"],
    queryFn: async () => {
      const { data } = await supabase.from("course_categories").select("*").order("sort_order");
      return data || [];
    },
  });

  const { data: adminMessages } = useQuery({
    queryKey: ["admin_messages"],
    queryFn: async () => {
      const { data } = await supabase.from("admin_messages").select("*").eq("is_published", true).order("sort_order");
      return data || [];
    },
  });

  const hero = landingSections?.find((s: any) => s.is_featured);
  const heroImages = parseImages(hero?.image_url || null);
  const hasHeroText = !!(hero?.title?.trim() || hero?.content?.trim() || siteSettings?.welcome_title || siteSettings?.welcome_subtitle);
  const categoryNames = ["All", ...(categories?.map((c: any) => c.name) || [])];

  const filteredCourses = (courses || []).filter((c: any) => {
    const catName = c.course_categories?.name || "";
    const matchCategory = selectedCategory === "All" || catName === selectedCategory;
    const matchSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div>
      {/* Hero Section */}
      <section className="relative min-h-[500px] flex items-center overflow-hidden">
        {heroImages.length > 0 ? (
          <>
            <HeroCarousel images={heroImages} />
            {hasHeroText && <div className="absolute inset-0 bg-foreground/60 z-10" />}
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-accent/70" />
        )}
        {hasHeroText && (
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <h1 className="font-display text-4xl md:text-6xl font-bold text-white mb-4 leading-tight">
                {hero?.title || siteSettings?.welcome_title || "Welcome"}
              </h1>
              <p className="text-white/85 text-lg md:text-xl mb-8 leading-relaxed">
                {hero?.content || siteSettings?.welcome_subtitle || ""}
              </p>
              {hero?.button_text && (
                <Button size="lg" asChild className="text-base px-8">
                  <Link to={hero.button_path || "/register"}>
                    {hero.button_text} <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              )}
            </motion.div>
          </div>
        )}
      </section>

      {/* Courses */}
      {(courses?.length ?? 0) > 0 && (
        <section id="courses" className="section-padding">
          <div className="container mx-auto">
            <div className="text-center mb-10">
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">Our Courses</h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                Explore our diverse range of courses designed to prepare students for academic excellence.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
              <div className="flex gap-2 flex-wrap justify-center">
                {categoryNames.map(cat => (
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

            {coursesLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCourses.map((course: any, i: number) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Card className="card-hover h-full">
                      <div className="h-40 bg-gradient-to-br from-primary/20 to-accent/20 rounded-t-xl flex items-center justify-center overflow-hidden">
                        {course.image_url ? (
                          <img src={course.image_url} alt={course.title} className="w-full h-full object-cover" />
                        ) : (
                          <BookOpen className="h-12 w-12 text-primary/50" />
                        )}
                      </div>
                      <CardContent className="p-5">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary">{course.course_categories?.name || "General"}</Badge>
                          {course.duration && <span className="text-xs text-muted-foreground">{course.duration}</span>}
                        </div>
                        <h3 className="font-semibold text-lg mb-1">{course.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{course.description}</p>
                        <div className="flex items-center justify-between">
                          {course.instructor && <span className="text-sm text-muted-foreground">{course.instructor}</span>}
                          {course.fee > 0 && <span className="font-semibold text-primary">৳{Number(course.fee).toLocaleString()}</span>}
                        </div>
                        <Button variant="outline" size="sm" className="w-full mt-3" asChild>
                          <Link to={`/courses/${course.id}`}>View Details</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
            {!coursesLoading && filteredCourses.length === 0 && (
              <p className="text-center text-muted-foreground py-12">No courses found.</p>
            )}
          </div>
        </section>
      )}

      {/* Team Messages */}
      <TeamMessagesSection messages={adminMessages || []} />
    </div>
  );
}

function TeamMessagesSection({ messages }: { messages: any[] }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  if (messages.length === 0) return null;

  const LINE_LIMIT = 5;

  const isLong = (content: string) => {
    if (!content) return false;
    return content.split("\n").length > LINE_LIMIT || content.length > 300;
  };

  const getPreview = (content: string) => {
    const lines = content.split("\n");
    if (lines.length > LINE_LIMIT) return lines.slice(0, LINE_LIMIT).join("\n");
    if (content.length > 300) return content.slice(0, 300);
    return content;
  };

  return (
    <section className="section-padding bg-card">
      <div className="container mx-auto">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-center mb-10">
          Messages from Our Team
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {messages.map((msg: any, i: number) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="card-hover text-center p-8">
                <div className="mb-4 flex justify-center">
                  <Avatar className="w-24 h-24 border-4 border-primary/20">
                    {msg.image_url ? <AvatarImage src={msg.image_url} alt={msg.author_name} /> : null}
                    <AvatarFallback className="text-2xl font-bold">
                      {msg.author_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <h3 className="font-semibold text-lg">{msg.author_name}</h3>
                <p className="text-sm text-muted-foreground">
                  {msg.role}{msg.pronouns ? ` · ${msg.pronouns}` : ""}
                </p>
                <h4 className="font-display text-lg font-medium mt-4 mb-2">{msg.title}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                  {isLong(msg.content) && !expanded[msg.id]
                    ? getPreview(msg.content) + "..."
                    : msg.content
                  }
                </p>
                {isLong(msg.content) && (
                  <div className="mt-3">
                    {expanded[msg.id] ? (
                      <Button variant="ghost" size="sm" onClick={() => setExpanded(p => ({ ...p, [msg.id]: false }))}>
                        Show Less
                      </Button>
                    ) : (
                      <div className="flex gap-2 justify-center">
                        <Button variant="ghost" size="sm" onClick={() => setExpanded(p => ({ ...p, [msg.id]: true }))}>
                          See More
                        </Button>
                        <Button variant="outline" size="sm" asChild>
                          <Link to="/team-messages">Read Full Message</Link>
                        </Button>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
