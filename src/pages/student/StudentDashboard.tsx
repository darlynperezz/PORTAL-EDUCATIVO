import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Course, Profile } from '../../lib/supabase';
import Layout from '../../components/Layout';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Loading from '../../components/ui/Loading';
import { BookOpen, Users, CheckCircle, Plus } from 'lucide-react';

interface CourseWithTeacher extends Course {
  teacher: Profile;
  isEnrolled: boolean;
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [myCourses, setMyCourses] = useState<CourseWithTeacher[]>([]);
  const [availableCourses, setAvailableCourses] = useState<CourseWithTeacher[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    setLoading(true);

    const { data: enrollmentsData } = await supabase
      .from('enrollments')
      .select('course_id')
      .eq('student_id', user.id);

    const enrolledCourseIds = enrollmentsData?.map(e => e.course_id) || [];

    const { data: coursesData } = await supabase
      .from('courses')
      .select(`
        *,
        teacher:profiles!courses_teacher_id_fkey(*)
      `)
      .order('created_at', { ascending: false });

    if (coursesData) {
      const coursesWithEnrollment = (coursesData as any[]).map(course => ({
        ...course,
        isEnrolled: enrolledCourseIds.includes(course.id),
      }));

      setMyCourses(coursesWithEnrollment.filter(c => c.isEnrolled));
      setAvailableCourses(coursesWithEnrollment.filter(c => !c.isEnrolled));
    }

    setLoading(false);
  };

  const handleEnroll = async (courseId: string) => {
    try {
      await supabase.from('enrollments').insert({
        course_id: courseId,
        student_id: user?.id,
      });

      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleUnenroll = async (courseId: string) => {
    if (!confirm('Are you sure you want to unenroll from this course?')) return;

    try {
      await supabase
        .from('enrollments')
        .delete()
        .eq('course_id', courseId)
        .eq('student_id', user?.id);

      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loading size="lg" text="Loading dashboard..." />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
          <p className="text-gray-600 mt-1">Welcome back! Continue your learning journey.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Enrolled Courses</p>
                <p className="text-3xl font-bold text-gray-900">{myCourses.length}</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Available Courses</p>
                <p className="text-3xl font-bold text-gray-900">{availableCourses.length}</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-amber-100 p-3 rounded-lg">
                <Users className="w-8 h-8 text-amber-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Total Courses</p>
                <p className="text-3xl font-bold text-gray-900">
                  {myCourses.length + availableCourses.length}
                </p>
              </div>
            </CardBody>
          </Card>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">My Courses</h2>
          {myCourses.length === 0 ? (
            <Card>
              <CardBody className="text-center py-12">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">You are not enrolled in any courses yet.</p>
                <p className="text-gray-500 text-sm mt-2">
                  Browse available courses below to get started!
                </p>
              </CardBody>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {myCourses.map((course) => (
                <Card key={course.id} className="flex flex-col">
                  <CardHeader>
                    <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Teacher: {course.teacher.full_name}
                    </p>
                  </CardHeader>
                  <CardBody className="flex-1 flex flex-col">
                    <p className="text-gray-600 text-sm mb-4 flex-1 line-clamp-3">
                      {course.description || 'No description'}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => navigate(`/student/course/${course.id}`)}
                        className="flex-1"
                      >
                        View Course
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => handleUnenroll(course.id)}
                      >
                        Unenroll
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Available Courses</h2>
          {availableCourses.length === 0 ? (
            <Card>
              <CardBody className="text-center py-12">
                <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">You are enrolled in all available courses!</p>
              </CardBody>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableCourses.map((course) => (
                <Card key={course.id} className="flex flex-col">
                  <CardHeader>
                    <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Teacher: {course.teacher.full_name}
                    </p>
                  </CardHeader>
                  <CardBody className="flex-1 flex flex-col">
                    <p className="text-gray-600 text-sm mb-4 flex-1 line-clamp-3">
                      {course.description || 'No description'}
                    </p>
                    <Button
                      size="sm"
                      onClick={() => handleEnroll(course.id)}
                      className="w-full flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Enroll Now
                    </Button>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
