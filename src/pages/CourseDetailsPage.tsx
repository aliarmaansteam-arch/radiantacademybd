import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, User, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

export default function CourseDetailsPage() {
  const { id } = useParams();
  const { language, t } = useLanguage();
  const bn = language === "bn";

  const { data: course, isLoading } = useQuery({
    queryKey: ["course", id],
    queryFn: async () => {
      const { data } = await supabase
        .from("courses")
        .select("*, course_categories(name, name_bn)")
        .eq("id", id!)
        .single();
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="section-padding flex justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="section-padding text-center">
        <h1 className="text-2xl font-bold mb-4">{bn ? "কোর্স পাওয়া যায়নি" : "Course not found"}</h1>
        <Button asChild><Link to="/">{bn ? "হোমে ফিরুন" : "Back to Home"}</Link></Button>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container mx-auto max-w-4xl">
        <Button variant="ghost" size="sm" asChild className="mb-6">
          <Link to="/"><ArrowLeft className="mr-2 h-4 w-4" /> {bn ? "কোর্সে ফিরুন" : "Back to Courses"}</Link>
        </Button>

        <div className="bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl flex items-center justify-center mb-8 overflow-hidden">
          {course.image_url ? (
            <img
              src={course.image_url}
              alt={t(course.title, course.title_bn)}
              className="w-full max-h-[50vh] object-contain"
              loading="lazy"
              sizes="(max-width: 768px) 100vw, 896px"
            />
          ) : (
            <div className="h-56 flex items-center justify-center w-full">
              <BookOpen className="h-20 w-20 text-primary/40" />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Badge variant="secondary" className={`mb-3 ${bn ? "font-bangla" : ""}`}>
              {t(course.course_categories?.name, course.course_categories?.name_bn) || (bn ? "সাধারণ" : "General")}
            </Badge>
            <h1 className={`font-display text-3xl md:text-4xl font-bold mb-4 ${bn ? "font-bangla" : ""}`}>
              {t(course.title, course.title_bn)}
            </h1>
            <p className={`text-muted-foreground leading-relaxed ${bn ? "font-bangla" : ""}`}>
              {t(course.description, course.description_bn)}
            </p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-4">
              {Number(course.fee) > 0 && (
                <div className="text-3xl font-bold text-primary">৳{Number(course.fee).toLocaleString()}</div>
              )}
              <div className="space-y-3 text-sm">
                {course.instructor && (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className={bn ? "font-bangla" : ""}>{t(course.instructor, course.instructor_bn)}</span>
                  </div>
                )}
                {course.duration && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className={bn ? "font-bangla" : ""}>{t(course.duration, course.duration_bn)}</span>
                  </div>
                )}
              </div>
              <Button className="w-full" asChild>
                <Link to="/register">{bn ? "ভর্তি হন" : "Enroll Now"}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
