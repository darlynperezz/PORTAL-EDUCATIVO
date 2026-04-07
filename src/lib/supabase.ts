import { createClient } from '@supabase/supabase-js';


const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xgxjmanhuxloskhikicf.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseAnonKey) {
  throw new Error('Missing VITE_SUPABASE_ANON_KEY environment variable');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'admin' | 'teacher' | 'student';

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  teacher_id: string;
  created_at: string;
  teacher?: Profile;
}

export interface Enrollment {
  id: string;
  course_id: string;
  student_id: string;
  enrolled_at: string;
}

export interface Assignment {
  id: string;
  course_id: string;
  title: string;
  description: string;
  due_date: string;
  max_grade: number;
  created_at: string;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  content: string;
  file_url?: string;
  grade?: number;
  feedback?: string;
  submitted_at: string;
  student?: Profile;
}

export interface Evaluation {
  id: string;
  course_id: string;
  title: string;
  description: string;
  time_limit: number;
  max_attempts: number;
  created_at: string;
}

export interface Question {
  id: string;
  evaluation_id: string;
  question_text: string;
  question_type: 'multiple_choice' | 'true_false';
  options: string[];
  correct_answer: string;
  points: number;
}

export interface EvaluationAttempt {
  id: string;
  evaluation_id: string;
  student_id: string;
  answers: Record<string, string>;
  score: number;
  max_score: number;
  completed_at: string;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  subject: string;
  content: string;
  read: boolean;
  sent_at: string;
  sender?: Profile;
  receiver?: Profile;
}
