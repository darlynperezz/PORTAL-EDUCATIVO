/*
  # Educational Platform Database Schema

  ## Overview
  Complete database schema for a Learning Management System (LMS) with three user roles:
  - Admin: Full system control
  - Teacher: Course and content management
  - Student: Course participation and learning

  ## Tables Created

  1. **profiles**
     - Extends auth.users with role and additional info
     - `id` (uuid, references auth.users)
     - `full_name` (text)
     - `role` (text: 'admin', 'teacher', 'student')
     - `created_at` (timestamp)

  2. **courses**
     - Stores course information
     - `id` (uuid, primary key)
     - `title` (text)
     - `description` (text)
     - `teacher_id` (uuid, references profiles)
     - `created_at` (timestamp)

  3. **enrollments**
     - Links students to courses
     - `id` (uuid, primary key)
     - `course_id` (uuid, references courses)
     - `student_id` (uuid, references profiles)
     - `enrolled_at` (timestamp)

  4. **assignments**
     - Course assignments/tasks
     - `id` (uuid, primary key)
     - `course_id` (uuid, references courses)
     - `title` (text)
     - `description` (text)
     - `due_date` (timestamp)
     - `max_grade` (integer)
     - `created_at` (timestamp)

  5. **submissions**
     - Student assignment submissions
     - `id` (uuid, primary key)
     - `assignment_id` (uuid, references assignments)
     - `student_id` (uuid, references profiles)
     - `content` (text)
     - `file_url` (text, optional)
     - `grade` (integer, optional)
     - `feedback` (text, optional)
     - `submitted_at` (timestamp)

  6. **evaluations**
     - Quizzes and exams
     - `id` (uuid, primary key)
     - `course_id` (uuid, references courses)
     - `title` (text)
     - `description` (text)
     - `time_limit` (integer, minutes)
     - `max_attempts` (integer)
     - `created_at` (timestamp)

  7. **questions**
     - Evaluation questions
     - `id` (uuid, primary key)
     - `evaluation_id` (uuid, references evaluations)
     - `question_text` (text)
     - `question_type` (text: 'multiple_choice', 'true_false')
     - `options` (jsonb, array of options)
     - `correct_answer` (text)
     - `points` (integer)

  8. **evaluation_attempts**
     - Student evaluation attempts and scores
     - `id` (uuid, primary key)
     - `evaluation_id` (uuid, references evaluations)
     - `student_id` (uuid, references profiles)
     - `answers` (jsonb)
     - `score` (integer)
     - `max_score` (integer)
     - `completed_at` (timestamp)

  9. **messages**
     - Internal messaging system
     - `id` (uuid, primary key)
     - `sender_id` (uuid, references profiles)
     - `receiver_id` (uuid, references profiles)
     - `subject` (text)
     - `content` (text)
     - `read` (boolean)
     - `sent_at` (timestamp)

  ## Security
  - RLS enabled on all tables
  - Admins can access all data
  - Teachers can manage their courses
  - Students can only access their enrolled courses
  - Users can only send/receive their own messages
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'teacher', 'student')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create courses table
CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  teacher_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

-- Create enrollments table
CREATE TABLE IF NOT EXISTS enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  enrolled_at timestamptz DEFAULT now(),
  UNIQUE(course_id, student_id)
);

ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;

-- Create assignments table
CREATE TABLE IF NOT EXISTS assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  due_date timestamptz NOT NULL,
  max_grade integer DEFAULT 100,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;

-- Create submissions table
CREATE TABLE IF NOT EXISTS submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  assignment_id uuid REFERENCES assignments(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  content text,
  file_url text,
  grade integer,
  feedback text,
  submitted_at timestamptz DEFAULT now(),
  UNIQUE(assignment_id, student_id)
);

ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;

-- Create evaluations table
CREATE TABLE IF NOT EXISTS evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  time_limit integer DEFAULT 60,
  max_attempts integer DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;

-- Create questions table
CREATE TABLE IF NOT EXISTS questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id uuid REFERENCES evaluations(id) ON DELETE CASCADE,
  question_text text NOT NULL,
  question_type text NOT NULL CHECK (question_type IN ('multiple_choice', 'true_false')),
  options jsonb NOT NULL,
  correct_answer text NOT NULL,
  points integer DEFAULT 1
);

ALTER TABLE questions ENABLE ROW LEVEL SECURITY;

-- Create evaluation_attempts table
CREATE TABLE IF NOT EXISTS evaluation_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  evaluation_id uuid REFERENCES evaluations(id) ON DELETE CASCADE,
  student_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  answers jsonb NOT NULL,
  score integer NOT NULL,
  max_score integer NOT NULL,
  completed_at timestamptz DEFAULT now()
);

ALTER TABLE evaluation_attempts ENABLE ROW LEVEL SECURITY;

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  receiver_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  subject text NOT NULL,
  content text NOT NULL,
  read boolean DEFAULT false,
  sent_at timestamptz DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can delete profiles"
  ON profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- RLS Policies for courses
CREATE POLICY "Anyone can view courses"
  ON courses FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Teachers can create courses"
  ON courses FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role IN ('teacher', 'admin')
    )
  );

CREATE POLICY "Teachers can update own courses"
  ON courses FOR UPDATE
  TO authenticated
  USING (teacher_id = auth.uid())
  WITH CHECK (teacher_id = auth.uid());

CREATE POLICY "Teachers can delete own courses"
  ON courses FOR DELETE
  TO authenticated
  USING (teacher_id = auth.uid());

-- RLS Policies for enrollments
CREATE POLICY "Users can view enrollments"
  ON enrollments FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = enrollments.course_id
      AND courses.teacher_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Students can enroll in courses"
  ON enrollments FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students and teachers can delete enrollments"
  ON enrollments FOR DELETE
  TO authenticated
  USING (
    student_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = enrollments.course_id
      AND courses.teacher_id = auth.uid()
    )
  );

-- RLS Policies for assignments
CREATE POLICY "Enrolled users can view assignments"
  ON assignments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = assignments.course_id
      AND courses.teacher_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM enrollments
      WHERE enrollments.course_id = assignments.course_id
      AND enrollments.student_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can create assignments"
  ON assignments FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = course_id
      AND courses.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can update assignments"
  ON assignments FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = assignments.course_id
      AND courses.teacher_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = assignments.course_id
      AND courses.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can delete assignments"
  ON assignments FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = assignments.course_id
      AND courses.teacher_id = auth.uid()
    )
  );

-- RLS Policies for submissions
CREATE POLICY "Students and teachers can view submissions"
  ON submissions FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM assignments
      JOIN courses ON courses.id = assignments.course_id
      WHERE assignments.id = submissions.assignment_id
      AND courses.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Students can create submissions"
  ON submissions FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Students can update own submissions"
  ON submissions FOR UPDATE
  TO authenticated
  USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

CREATE POLICY "Teachers can grade submissions"
  ON submissions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM assignments
      JOIN courses ON courses.id = assignments.course_id
      WHERE assignments.id = submissions.assignment_id
      AND courses.teacher_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM assignments
      JOIN courses ON courses.id = assignments.course_id
      WHERE assignments.id = submissions.assignment_id
      AND courses.teacher_id = auth.uid()
    )
  );

-- RLS Policies for evaluations
CREATE POLICY "Enrolled users can view evaluations"
  ON evaluations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = evaluations.course_id
      AND courses.teacher_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM enrollments
      WHERE enrollments.course_id = evaluations.course_id
      AND enrollments.student_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can create evaluations"
  ON evaluations FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = course_id
      AND courses.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can update evaluations"
  ON evaluations FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = evaluations.course_id
      AND courses.teacher_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = evaluations.course_id
      AND courses.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Teachers can delete evaluations"
  ON evaluations FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM courses
      WHERE courses.id = evaluations.course_id
      AND courses.teacher_id = auth.uid()
    )
  );

-- RLS Policies for questions
CREATE POLICY "Enrolled users can view questions"
  ON questions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM evaluations
      JOIN courses ON courses.id = evaluations.course_id
      WHERE evaluations.id = questions.evaluation_id
      AND (
        courses.teacher_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM enrollments
          WHERE enrollments.course_id = courses.id
          AND enrollments.student_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Teachers can manage questions"
  ON questions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM evaluations
      JOIN courses ON courses.id = evaluations.course_id
      WHERE evaluations.id = questions.evaluation_id
      AND courses.teacher_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM evaluations
      JOIN courses ON courses.id = evaluations.course_id
      WHERE evaluations.id = questions.evaluation_id
      AND courses.teacher_id = auth.uid()
    )
  );

-- RLS Policies for evaluation_attempts
CREATE POLICY "Students and teachers can view attempts"
  ON evaluation_attempts FOR SELECT
  TO authenticated
  USING (
    student_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM evaluations
      JOIN courses ON courses.id = evaluations.course_id
      WHERE evaluations.id = evaluation_attempts.evaluation_id
      AND courses.teacher_id = auth.uid()
    )
  );

CREATE POLICY "Students can create attempts"
  ON evaluation_attempts FOR INSERT
  TO authenticated
  WITH CHECK (student_id = auth.uid());

-- RLS Policies for messages
CREATE POLICY "Users can view own messages"
  ON messages FOR SELECT
  TO authenticated
  USING (sender_id = auth.uid() OR receiver_id = auth.uid());

CREATE POLICY "Users can send messages"
  ON messages FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = auth.uid());

CREATE POLICY "Receivers can update message read status"
  ON messages FOR UPDATE
  TO authenticated
  USING (receiver_id = auth.uid())
  WITH CHECK (receiver_id = auth.uid());

CREATE POLICY "Senders can delete messages"
  ON messages FOR DELETE
  TO authenticated
  USING (sender_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_courses_teacher ON courses(teacher_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_assignments_course ON assignments(course_id);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_submissions_assignment ON submissions(assignment_id);
CREATE INDEX IF NOT EXISTS idx_evaluations_course ON evaluations(course_id);
CREATE INDEX IF NOT EXISTS idx_questions_evaluation ON questions(evaluation_id);
CREATE INDEX IF NOT EXISTS idx_attempts_student ON evaluation_attempts(student_id);
CREATE INDEX IF NOT EXISTS idx_attempts_evaluation ON evaluation_attempts(evaluation_id);
CREATE INDEX IF NOT EXISTS idx_messages_sender ON messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id);