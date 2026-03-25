import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Clock, User, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { courses } from "@/lib/mock-data";

export default function CourseDetailsPage() {
  const { id } = useParams();
  const course = courses.find(c => c.id === id);

  if (!course) {
    return (
      <div className="section-padding text-center">
        <h1 className="text-2xl font-bold mb-4">Course not found</h1>
        <Button asChild><Link to="/">Back to Home</Link></Button>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container mx-auto max-w-4xl">
        <Button variant="ghost" size="sm" asChild className="mb-6">
          <Link to="/"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Courses</Link>
        </Button>

        <div className="bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl h-56 flex items-center justify-center mb-8">
          <BookOpen className="h-20 w-20 text-primary/40" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Badge variant="secondary" className="mb-3">{course.category}</Badge>
            <h1 className="font-display text-3xl md:text-4xl font-bold mb-4">{course.title}</h1>
            <p className="text-muted-foreground leading-relaxed mb-6">{course.description}</p>
            <p className="text-muted-foreground leading-relaxed">
              This comprehensive course covers fundamental and advanced topics with practical applications.
              Students will engage in hands-on projects, assessments, and collaborative learning experiences
              designed to build a strong foundation for further studies and career success.
            </p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="text-3xl font-bold text-primary">৳{course.fee.toLocaleString()}</div>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span>{course.instructor}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{course.duration}</span>
                </div>
              </div>
              <Button className="w-full" asChild>
                <Link to="/register">Enroll Now</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
