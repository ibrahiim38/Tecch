export type CourseLevel = "beginner" | "intermediate" | "advanced";

export interface StudentProfile {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: "student" | "super_admin";
  theme_preference: "light" | "dark";
  tour_completed: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  level: CourseLevel;
  order_index: number;
  is_published: boolean;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  status: "in_progress" | "completed";
  progress_percent: number;
  completed_modules_count: number;
  total_modules_count: number;
  last_activity_at: string;
  courses?: Course;
}

export interface Bookmark {
  id: string;
  student_id: string;
  course_id: string;
  created_at: string;
  courses?: Course;
}

export interface StudentNotification {
  id: string;
  student_id: string;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface StudentActivityItem {
  id: string;
  student_id: string;
  action: string;
  course_title: string | null;
  created_at: string;
}

export type LessonType = "video" | "written" | "exercise";

export interface CourseModule {
  id: string;
  course_id: string;
  module_number: number;
  title: string;
  description: string;
  is_locked_by_default: boolean;
  pass_score: number;
  max_attempts: number;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  lesson_type: LessonType;
  youtube_url: string | null;
  video_source: string | null;
  content: string;
  order_index: number;
  is_required: boolean;
  is_published: boolean;
}

export interface ModuleProgress {
  id: string;
  student_id: string;
  module_id: string;
  course_id: string;
  is_unlocked: boolean;
  is_completed: boolean;
  completed_at: string | null;
}

export interface StudentQuizOption {
  id: string;
  option_text: string;
  order_index: number;
}

export interface StudentQuizQuestion {
  id: string;
  question_text: string;
  topic_area: string;
  order_index: number;
  options: StudentQuizOption[];
}

export interface StudentQuiz {
  id: string;
  title: string;
  description: string;
  pass_score: number;
  max_attempts: number;
  questions: StudentQuizQuestion[];
}

export interface QuizQuestionResult {
  question_id: string;
  question_text: string;
  topic_area: string;
  selected_option_id: string | null;
  correct_option_id: string;
  correct_option_text: string;
  is_correct: boolean;
}

export interface QuizAttempt {
  id: string;
  attempt_number: number;
  score_percent: number;
  passed: boolean;
  results_json: QuizQuestionResult[];
  weak_areas: string[];
  created_at: string;
}
