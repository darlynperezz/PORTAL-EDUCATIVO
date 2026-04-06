import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase, Course, Assignment, Enrollment, Profile, Submission } from '../../lib/supabase';
import Layout from '../../components/Layout';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Loading from '../../components/ui/Loading';
import { ArrowLeft, Plus, Users, ClipboardList, Calendar, CheckCircle, Clock } from 'lucide-react';

export default function CourseManagement() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [enrollments, setEnrollments] = useState<(Enrollment & { student: Profile })[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAssignmentModal, setShowAssignmentModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: '',
    max_grade: 100,
  });

  useEffect(() => {
    loadData();
  }, [courseId]);

  const loadData = async () => {
    if (!courseId) return;

    setLoading(true);

    const { data: courseData } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single();

    const { data: assignmentsData } = await supabase
      .from('assignments')
      .select('*')
      .eq('course_id', courseId)
      .order('due_date', { ascending: true });

    const { data: enrollmentsData } = await supabase
      .from('enrollments')
      .select(`
        *,
        student:profiles!enrollments_student_id_fkey(*)
      `)
      .eq('course_id', courseId);

    if (courseData) setCourse(courseData);
    if (assignmentsData) setAssignments(assignmentsData);
    if (enrollmentsData) setEnrollments(enrollmentsData as any);

    setLoading(false);
  };

  const handleCreateAssignment = async () => {
    try {
      await supabase.from('assignments').insert({
        course_id: courseId,
        title: formData.title,
        description: formData.description,
        due_date: formData.due_date,
        max_grade: formData.max_grade,
      });

      setShowAssignmentModal(false);
      setFormData({ title: '', description: '', due_date: '', max_grade: 100 });
      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const viewSubmissions = (assignmentId: string) => {
    navigate(`/teacher/assignment/${assignmentId}/submissions`);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loading size="lg" text="Loading course..." />
        </div>
      </Layout>
    );
  }

  if (!course) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600">Course not found</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/dashboard')}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
            <p className="text-gray-600 mt-1">{course.description}</p>
          </div>
          <Button
            onClick={() => navigate(`/teacher/course/${courseId}/evaluations`)}
            variant="secondary"
          >
            Manage Evaluations
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">Students</h2>
              </div>
              <span className="text-2xl font-bold text-blue-600">{enrollments.length}</span>
            </CardHeader>
            <CardBody>
              {enrollments.length === 0 ? (
                <p className="text-gray-600 text-sm">No students enrolled yet</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {enrollments.map((enrollment) => (
                    <div
                      key={enrollment.id}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                    >
                      <span className="text-sm font-medium">{enrollment.student.full_name}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(enrollment.enrolled_at).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-green-600" />
                <h2 className="text-lg font-semibold text-gray-900">Assignments</h2>
              </div>
              <Button
                size="sm"
                onClick={() => setShowAssignmentModal(true)}
                className="flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                New
              </Button>
            </CardHeader>
            <CardBody>
              {assignments.length === 0 ? (
                <p className="text-gray-600 text-sm">No assignments yet</p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {assignments.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                      onClick={() => viewSubmissions(assignment.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{assignment.title}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Calendar className="w-3 h-3 text-gray-500" />
                            <span className="text-xs text-gray-600">
                              Due: {new Date(assignment.due_date).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        {new Date(assignment.due_date) < new Date() ? (
                          <CheckCircle className="w-4 h-4 text-gray-400" />
                        ) : (
                          <Clock className="w-4 h-4 text-amber-500" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={showAssignmentModal}
        onClose={() => setShowAssignmentModal(false)}
        title="Create New Assignment"
      >
        <div className="space-y-4">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Assignment title"
            required
          />

          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Assignment instructions..."
            rows={4}
          />

          <Input
            label="Due Date"
            type="datetime-local"
            value={formData.due_date}
            onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
            required
          />

          <Input
            label="Maximum Grade"
            type="number"
            value={formData.max_grade}
            onChange={(e) => setFormData({ ...formData, max_grade: parseInt(e.target.value) })}
            required
          />

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowAssignmentModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button onClick={handleCreateAssignment} className="flex-1">
              Create
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
