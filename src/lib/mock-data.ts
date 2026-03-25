// Mock data for development — will be replaced with Supabase queries

export const siteSettings = {
  site_name: "Radiant Academy",
  logo_url: "",
  welcome_title: "Illuminate Your Future",
  welcome_subtitle: "A premier institution dedicated to academic excellence and holistic student development",
};

export const navLinks = [
  { id: "1", label: "Home", path: "/", sort_order: 1, is_visible: true },
  { id: "2", label: "About", path: "/about", sort_order: 2, is_visible: true },
  { id: "3", label: "Courses", path: "/#courses", sort_order: 3, is_visible: true },
  { id: "4", label: "Contact", path: "/contact", sort_order: 4, is_visible: true },
];

export const landingSections = [
  {
    id: "1",
    title: "Empowering Minds, Shaping Futures",
    content: "Join Radiant Academy and unlock your full potential with world-class education, experienced faculty, and a nurturing learning environment.",
    image_url: "",
    button_text: "Get Started",
    button_path: "/register",
    is_featured: true,
    sort_order: 1,
  },
  {
    id: "2",
    title: "Modern Learning Environment",
    content: "State-of-the-art classrooms, digital labs, and interactive learning tools designed for 21st-century education.",
    image_url: "",
    button_text: "Learn More",
    button_path: "/about",
    is_featured: false,
    sort_order: 2,
  },
];

export const courses = [
  { id: "1", title: "Mathematics", description: "Advanced mathematics covering algebra, calculus, and geometry", category: "Science", image_url: "", instructor: "Dr. Rahman", duration: "6 months", fee: 15000 },
  { id: "2", title: "English Literature", description: "Comprehensive study of English literature and composition", category: "Arts", image_url: "", instructor: "Ms. Fatima", duration: "6 months", fee: 12000 },
  { id: "3", title: "Physics", description: "Fundamental and advanced physics with practical labs", category: "Science", image_url: "", instructor: "Mr. Karim", duration: "6 months", fee: 15000 },
  { id: "4", title: "Computer Science", description: "Programming, data structures, and modern computing", category: "Technology", image_url: "", instructor: "Mr. Hasan", duration: "6 months", fee: 18000 },
  { id: "5", title: "Bengali", description: "Bengali language, grammar, and literature studies", category: "Arts", image_url: "", instructor: "Ms. Sultana", duration: "6 months", fee: 10000 },
  { id: "6", title: "Chemistry", description: "Organic, inorganic, and physical chemistry", category: "Science", image_url: "", instructor: "Dr. Islam", duration: "6 months", fee: 15000 },
];

export const courseCategories = ["All", "Science", "Arts", "Technology"];

export const adminMessages = [
  { id: "1", author_name: "Dr. Aminul Haque", role: "Principal", pronouns: "He/Him", title: "Welcome to a New Academic Year", content: "As we embark on another exciting academic year, I want to welcome all students, parents, and staff to Radiant Academy. Together, we will continue our journey of excellence.", image_url: "", is_published: true, sort_order: 1 },
  { id: "2", author_name: "Nasreen Akter", role: "Vice Principal", pronouns: "She/Her", title: "Commitment to Excellence", content: "Our dedication to providing the best education remains unwavering. We are introducing new programs and resources to support every student's growth.", image_url: "", is_published: true, sort_order: 2 },
];

export const footerSections = [
  {
    id: "1", title: "Quick Links", sort_order: 1,
    links: [
      { id: "1", label: "About Us", url: "/about" },
      { id: "2", label: "Courses", url: "/#courses" },
      { id: "3", label: "Contact", url: "/contact" },
    ],
  },
  {
    id: "2", title: "Academic", sort_order: 2,
    links: [
      { id: "4", label: "Admissions", url: "/contact" },
      { id: "5", label: "Student Portal", url: "/student" },
      { id: "6", label: "Results", url: "/student/results" },
    ],
  },
  {
    id: "3", title: "Contact", sort_order: 3,
    links: [
      { id: "7", label: "info@radiantacademy.edu", url: "mailto:info@radiantacademy.edu" },
      { id: "8", label: "+880 1234 567890", url: "tel:+8801234567890" },
      { id: "9", label: "Dhaka, Bangladesh", url: "#" },
    ],
  },
];

export const socialLinks = [
  { id: "1", platform: "facebook", url: "https://facebook.com", is_visible: true },
  { id: "2", platform: "instagram", url: "https://instagram.com", is_visible: true },
  { id: "3", platform: "linkedin", url: "https://linkedin.com", is_visible: true },
  { id: "4", platform: "youtube", url: "https://youtube.com", is_visible: true },
];

// Student mock data
export const studentProfile = {
  id: "student-1",
  full_name: "Arif Hossain",
  email: "arif@example.com",
  student_id: "RA-2025-00001",
  phone: "+880 1712 345678",
  avatar_url: "",
};

export const studentFees = [
  { id: "1", description: "Tuition Fee - January 2025", amount: 15000, status: "paid", due_date: "2025-01-15", paid_date: "2025-01-10" },
  { id: "2", description: "Tuition Fee - February 2025", amount: 15000, status: "paid", due_date: "2025-02-15", paid_date: "2025-02-12" },
  { id: "3", description: "Tuition Fee - March 2025", amount: 15000, status: "due", due_date: "2025-03-15", paid_date: null },
  { id: "4", description: "Lab Fee - Q1 2025", amount: 5000, status: "overdue", due_date: "2025-02-28", paid_date: null },
];

export const examResults = [
  { id: "1", subject: "Mathematics", exam_type: "Midterm", marks: 85, total_marks: 100, grade: "A", date: "2025-01-20" },
  { id: "2", subject: "English", exam_type: "Midterm", marks: 78, total_marks: 100, grade: "A-", date: "2025-01-21" },
  { id: "3", subject: "Physics", exam_type: "Midterm", marks: 92, total_marks: 100, grade: "A+", date: "2025-01-22" },
  { id: "4", subject: "Chemistry", exam_type: "Weekly", marks: 18, total_marks: 20, grade: "A+", date: "2025-02-05" },
  { id: "5", subject: "Computer Science", exam_type: "Weekly", marks: 16, total_marks: 20, grade: "A", date: "2025-02-06" },
];

export const studyMaterials = [
  { id: "1", title: "Algebra Notes Ch. 1-5", course: "Mathematics", type: "pdf", url: "#", uploaded_at: "2025-01-10" },
  { id: "2", title: "English Grammar Guide", course: "English Literature", type: "pdf", url: "#", uploaded_at: "2025-01-15" },
  { id: "3", title: "Physics Lab Manual", course: "Physics", type: "pdf", url: "#", uploaded_at: "2025-01-20" },
  { id: "4", title: "Programming Basics Video", course: "Computer Science", type: "video", url: "#", uploaded_at: "2025-02-01" },
];

export const notices = [
  { id: "1", title: "Midterm Exam Schedule", content: "Midterm examinations will begin from March 15, 2025. Detailed schedule attached.", date: "2025-03-01", is_active: true, attachment_url: "#" },
  { id: "2", title: "Holiday Notice - Independence Day", content: "The academy will remain closed on March 26, 2025 for Independence Day.", date: "2025-03-10", is_active: true, attachment_url: null },
  { id: "3", title: "Sports Day Event", content: "Annual Sports Day will be held on April 5, 2025. All students are encouraged to participate.", date: "2025-03-15", is_active: true, attachment_url: "#" },
];

// Admin stats
export const adminStats = {
  totalStudents: 1247,
  totalTeachers: 68,
  totalCourses: 24,
  totalRevenue: 18750000,
  activeEnrollments: 3420,
  pendingFees: 2340000,
};
