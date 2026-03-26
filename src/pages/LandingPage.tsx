import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowRight, BookOpen, Loader2, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { HeroCarousel } from "@/components/HeroCarousel";
import { useLanguage } from "@/contexts/LanguageContext";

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
  const { language, t } = useLanguage();
  const bn = language === "bn";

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
      const { data } = await supabase.from("courses").select("*, course_categories(name, name_bn)").order("title");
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
  const heroTitle = t(hero?.title, hero?.title_bn) || t(siteSettings?.welcome_title, siteSettings?.welcome_title_bn);
  const heroContent = t(hero?.content, hero?.content_bn) || t(siteSettings?.welcome_subtitle, siteSettings?.welcome_subtitle_bn);
  const hasHeroText = !!(heroTitle?.trim() || heroContent?.trim());
  const sizeMap: Record<string, string> = {
    sm: "0.875rem", base: "1rem", lg: "1.125rem", xl: "1.25rem",
    "2xl": "1.5rem", "3xl": "1.875rem", "4xl": "2.25rem",
    "5xl": "3rem", "6xl": "3.75rem", "7xl": "4.5rem",
  };
  const h1FontSize = sizeMap[(siteSettings as any)?.h1_size || "4xl"] || "2.25rem";
  const h2FontSize = sizeMap[(siteSettings as any)?.h2_size || "3xl"] || "1.875rem";
  const h3FontSize = sizeMap[(siteSettings as any)?.h3_size || "lg"] || "1.125rem";
  const subtitleFontSize = sizeMap[(siteSettings as any)?.subtitle_size || "lg"] || "1.125rem";
  const siteNameFontSize = sizeMap[(siteSettings as any)?.site_name_size || "2xl"] || "1.5rem";
  const parentCategories = (categories || []).filter((c: any) => !c.parent_id);
  const getChildren = (parentId: string) => (categories || []).filter((c: any) => c.parent_id === parentId);
  const [expandedParent, setExpandedParent] = useState<string | null>(null);

  // Collect all selected category IDs for filtering
  const getSelectedCategoryIds = (): string[] | null => {
    if (selectedCategory === "All") return null;
    // Find the category by translated name
    const match = (categories || []).find((c: any) => t(c.name, c.name_bn) === selectedCategory);
    if (!match) return null;
    // If it's a parent, include it + all its children
    if (!match.parent_id) {
      const childIds = getChildren(match.id).map((c: any) => c.id);
      return [match.id, ...childIds];
    }
    return [match.id];
  };

  const selectedIds = getSelectedCategoryIds();

  const filteredCourses = (courses || []).filter((c: any) => {
    const matchCategory = !selectedIds || selectedIds.includes(c.category_id);
    const courseTitle = t(c.title, c.title_bn);
    const matchSearch = courseTitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div>
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden">
        {heroImages.length > 0 ? (
          <>
            <HeroCarousel images={heroImages} />
            {hasHeroText && <div className="absolute inset-0 bg-foreground/60 z-10" />}
          </>
        ) : (
          <div className="min-h-[250px] sm:min-h-[350px] md:min-h-[450px] bg-gradient-to-r from-primary/90 to-accent/70" />
        )}
        {hasHeroText && (
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <h1 style={{ fontSize: h1FontSize }} className={`font-display font-bold text-white mb-3 md:mb-4 leading-tight ${bn ? "font-bangla" : ""}`}>
                {heroTitle || "Welcome"}
              </h1>
              <p style={{ fontSize: subtitleFontSize }} className={`text-white/85 mb-6 md:mb-8 leading-relaxed ${bn ? "font-bangla" : ""}`}>
                {heroContent || ""}
              </p>
              {hero?.button_text && (
                <Button size="lg" asChild className="text-base px-8">
                  <Link to={hero.button_path || "/register"}>
                    <span className={bn ? "font-bangla" : ""}>{t(hero.button_text, hero.button_text_bn)}</span> <ArrowRight className="ml-2 h-5 w-5" />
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
              <h2 style={{ fontSize: h2FontSize }} className={`font-display font-bold mb-3 ${bn ? "font-bangla" : ""}`}>
                {t((siteSettings as any)?.courses_heading || "Our Courses", (siteSettings as any)?.courses_heading_bn || "আমাদের কোর্সসমূহ")}
              </h2>
              <p className={`text-muted-foreground max-w-lg mx-auto ${bn ? "font-bangla" : ""}`}>
                {t((siteSettings as any)?.courses_subtitle || "Explore our diverse range of courses designed to prepare students for academic excellence.", (siteSettings as any)?.courses_subtitle_bn || "শিক্ষার্থীদের একাডেমিক উৎকর্ষতার জন্য আমাদের বিভিন্ন কোর্স দেখুন।")}
              </p>
            </div>

            <div className="flex flex-col gap-4 mb-8">
              <div className="flex flex-col items-start sm:items-center gap-2 w-full">
                {/* Parent categories - swipeable on mobile */}
                <div className="w-full overflow-x-auto pb-2 no-scrollbar snap-x snap-mandatory scroll-smooth touch-pan-x">
                  <div className="flex gap-2 sm:flex-wrap sm:justify-center w-max sm:w-auto px-1">
                    <button
                      onClick={() => { setSelectedCategory("All"); setExpandedParent(null); }}
                      className={`nav-pill whitespace-nowrap shrink-0 snap-start ${selectedCategory === "All" ? "nav-pill-active" : ""} ${bn ? "font-bangla" : ""}`}
                    >
                      {bn ? "সকল" : "All"}
                    </button>
                    {parentCategories.map((cat: any) => {
                      const catName = t(cat.name, cat.name_bn);
                      const isExpanded = expandedParent === cat.id;
                      const children = getChildren(cat.id);
                      const hasChildren = children.length > 0;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => {
                            if (hasChildren) {
                              setExpandedParent(isExpanded ? null : cat.id);
                              setSelectedCategory(catName);
                            } else {
                              setSelectedCategory(catName);
                              setExpandedParent(null);
                            }
                          }}
                          aria-expanded={hasChildren ? isExpanded : undefined}
                          className={`nav-pill whitespace-nowrap shrink-0 snap-start inline-flex items-center gap-1 ${selectedCategory === catName ? "nav-pill-active" : ""} ${bn ? "font-bangla" : ""}`}
                        >
                          {catName}
                          {hasChildren && (
                            <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`} aria-hidden />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {/* Subcategories - also swipeable on mobile */}
                {expandedParent && (
                  <div className="w-full overflow-x-auto pb-2 no-scrollbar snap-x snap-mandatory scroll-smooth touch-pan-x animate-in slide-in-from-top-2 duration-150">
                    <div className="flex gap-2 sm:flex-wrap sm:justify-center w-max sm:w-auto px-1">
                      {getChildren(expandedParent).map((sub: any) => {
                        const subName = t(sub.name, sub.name_bn);
                        return (
                          <button
                            key={sub.id}
                            onClick={() => setSelectedCategory(subName)}
                            className={`nav-pill whitespace-nowrap shrink-0 snap-start text-sm ${selectedCategory === subName ? "nav-pill-active" : ""} ${bn ? "font-bangla" : ""}`}
                          >
                            {subName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
              <div className="relative w-full sm:w-64 ml-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={bn ? "কোর্স খুঁজুন..." : "Search courses..."}
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {coursesLoading ? (
              <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
                {filteredCourses.map((course: any, i: number) => (
                  <motion.div
                    key={course.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <Card className="card-hover h-full">
                      <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 rounded-t-xl flex items-center justify-center overflow-hidden">
                        {course.image_url ? (
                          <img src={course.image_url} alt={t(course.title, course.title_bn)} className="w-full h-full object-contain" loading="lazy" />
                        ) : (
                          <BookOpen className="h-8 w-8 sm:h-12 sm:w-12 text-primary/50" />
                        )}
                      </div>
                      <CardContent className="p-3 sm:p-5">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className={bn ? "font-bangla" : ""}>
                            {t(course.course_categories?.name, course.course_categories?.name_bn) || (bn ? "সাধারণ" : "General")}
                          </Badge>
                          {course.duration && <span className={`text-xs text-muted-foreground ${bn ? "font-bangla" : ""}`}>{t(course.duration, course.duration_bn)}</span>}
                        </div>
                        <h3 style={{ fontSize: h3FontSize }} className={`font-semibold mb-1 ${bn ? "font-bangla" : ""}`}>{t(course.title, course.title_bn)}</h3>
                        <p className={`text-sm text-muted-foreground mb-3 line-clamp-2 ${bn ? "font-bangla" : ""}`}>{t(course.description, course.description_bn)}</p>
                        <div className="flex items-center justify-between">
                          {course.instructor && <span className={`text-sm text-muted-foreground ${bn ? "font-bangla" : ""}`}>{t(course.instructor, course.instructor_bn)}</span>}
                          {course.fee > 0 && <span className="font-semibold text-primary">৳{Number(course.fee).toLocaleString()}</span>}
                        </div>
                        <Button variant="outline" size="sm" className="w-full mt-3" asChild>
                          <Link to={`/courses/${course.id}`}>{bn ? "বিস্তারিত দেখুন" : "View Details"}</Link>
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
            {!coursesLoading && filteredCourses.length === 0 && (
              <p className={`text-center text-muted-foreground py-12 ${bn ? "font-bangla" : ""}`}>
                {bn ? "কোনো কোর্স পাওয়া যায়নি।" : "No courses found."}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Team Messages */}
      <TeamMessagesSection messages={adminMessages || []} siteSettings={siteSettings} />
    </div>
  );
}

function TeamMessagesSection({ messages, siteSettings }: { messages: any[]; siteSettings: any }) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const { language, t } = useLanguage();
  const bn = language === "bn";
  const sizeMap: Record<string, string> = {
    sm: "0.875rem", base: "1rem", lg: "1.125rem", xl: "1.25rem",
    "2xl": "1.5rem", "3xl": "1.875rem", "4xl": "2.25rem",
    "5xl": "3rem", "6xl": "3.75rem", "7xl": "4.5rem",
  };
  const h2FontSize = sizeMap[siteSettings?.h2_size || "3xl"] || "1.875rem";
  if (messages.length === 0) return null;

  const isMobile = typeof window !== "undefined" && window.innerWidth < 640;
  const LINE_LIMIT = isMobile ? 3 : 5;

  const isLong = (content: string) => {
    if (!content) return false;
    return content.split("\n").length > LINE_LIMIT || content.length > 300;
  };

  const getPreview = (content: string) => {
    const lines = content.split("\n");
    if (lines.length > LINE_LIMIT) return lines.slice(0, LINE_LIMIT).join("\n");
    if (content.length > (isMobile ? 150 : 300)) return content.slice(0, isMobile ? 150 : 300);
    return content;
  };

  return (
    <section className="section-padding bg-card">
      <div className="container mx-auto">
        <h2 style={{ fontSize: h2FontSize }} className={`font-display font-bold text-center mb-10 ${bn ? "font-bangla" : ""}`}>
          {t(siteSettings?.team_heading || "Messages from Our Team", siteSettings?.team_heading_bn || "আমাদের টিমের বার্তা")}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-6 md:gap-8 max-w-4xl mx-auto">
          {messages.map((msg: any, i: number) => {
            const msgContent = t(msg.content, msg.content_bn);
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="card-hover text-center p-2.5 sm:p-5 md:p-8 h-full flex flex-col">
                  <div className="mb-2 sm:mb-4 flex justify-center">
                    <Avatar className="w-12 h-12 sm:w-20 sm:h-20 md:w-24 md:h-24 border-primary/20 border-0">
                      {msg.image_url ? <AvatarImage src={msg.image_url} alt={t(msg.author_name, msg.author_name_bn)} loading="lazy" /> : null}
                      <AvatarFallback className="text-lg sm:text-2xl md:text-3xl font-bold">
                        {msg.author_name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <h3 className={`font-semibold text-xs sm:text-base md:text-lg leading-tight ${bn ? "font-bangla" : ""}`}>{t(msg.author_name, msg.author_name_bn)}</h3>
                  <p className={`text-[10px] sm:text-xs md:text-sm text-muted-foreground mt-0.5 ${bn ? "font-bangla" : ""}`}>
                    {t(msg.role, msg.role_bn)}{msg.pronouns ? ` · ${msg.pronouns}` : ""}
                  </p>
                  <h4 className={`font-display text-xs sm:text-base md:text-lg font-medium mt-2 sm:mt-4 mb-1 sm:mb-2 leading-tight ${bn ? "font-bangla" : ""}`}>{t(msg.title, msg.title_bn)}</h4>
                  <p className={`text-[10px] sm:text-xs md:text-sm text-muted-foreground leading-relaxed whitespace-pre-line break-words flex-1 ${bn ? "font-bangla" : ""}`}>
                    {isLong(msgContent) && !expanded[msg.id]
                      ? getPreview(msgContent) + "..."
                      : msgContent
                    }
                  </p>
                  {isLong(msgContent) && (
                    <div className="mt-2 sm:mt-3">
                      {expanded[msg.id] ? (
                        <Button variant="ghost" size="sm" className="text-[10px] sm:text-xs h-7 sm:h-8" onClick={() => setExpanded(p => ({ ...p, [msg.id]: false }))}>
                          {bn ? "কম দেখুন" : "Show Less"}
                        </Button>
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-1 sm:gap-2 justify-center">
                          <Button variant="ghost" size="sm" className="text-[10px] sm:text-xs h-7 sm:h-8" onClick={() => setExpanded(p => ({ ...p, [msg.id]: true }))}>
                            {bn ? "আরও দেখুন" : "See More"}
                          </Button>
                          <Button variant="outline" size="sm" className="text-[10px] sm:text-xs h-7 sm:h-8" asChild>
                            <Link to="/team-messages">{bn ? "পুরো বার্তা পড়ুন" : "Read Full Message"}</Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
