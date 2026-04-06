import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Course } from '../../lib/supabase';
import Layout from '../../components/Layout';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Loading from '../../components/ui/Loading';
import { BookOpen, Users, ClipboardList, Plus, CreditCard as Edit2, Trash2 } from 'lucide-react';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [stats, setStats] = useState({ courses: 0, students: 0, assignments: 0 });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  });

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    setLoading(true);

    const { data: coursesData } = await supabase
      .from('courses')
      .select('*')
      .eq('teacher_id', user.id)
      .order('created_at', { ascending: false });

    if (coursesData) {
      setCourses(coursesData);

      const { count: enrollmentsCount } = await supabase
        .from('enrollments')
        .select('*', { count: 'exact', head: true })
        .in('course_id', coursesData.map(c => c.id));

      const { count: assignmentsCount } = await supabase
        .from('assignments')
        .select('*', { count: 'exact', head: true })
        .in('course_id', coursesData.map(c => c.id));

      setStats({
        courses: coursesData.length,
        students: enrollmentsCount || 0,
        assignments: assignmentsCount || 0,
      });
    }

    setLoading(false);
  };

  const handleCreateCourse = async () => {
    try {
      await supabase.from('courses').insert({
        title: formData.title,
        description: formData.description,
        teacher_id: user?.id,
      });

      setShowModal(false);
      setFormData({ title: '', description: '' });
      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleUpdateCourse = async () => {
    if (!editingCourse) return;

    try {
      await supabase
        .from('courses')
        .update({
          title: formData.title,
          description: formData.description,
        })
        .eq('id', editingCourse.id);

      setShowModal(false);
      setEditingCourse(null);
      setFormData({ title: '', description: '' });
      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course?')) return;

    try {
      await supabase.from('courses').delete().eq('id', courseId);
      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const openEditModal = (course: Course) => {
    setEditingCourse(course);
    setFormData({
      title: course.title,
      description: course.description || '',
    });
    setShowModal(true);
  };

  const openCreateModal = () => {
    setEditingCourse(null);
    setFormData({ title: '', description: '' });
    setShowModal(true);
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
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Teacher Dashboard</h1>
          <Button onClick={openCreateModal} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create Course
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-lg">
                <BookOpen className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">My Courses</p>
                <p className="text-3xl font-bold text-gray-900">{stats.courses}</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-green-100 p-3 rounded-lg">
                <Users className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Total Students</p>
                <p className="text-3xl font-bold text-gray-900">{stats.students}</p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="bg-amber-100 p-3 rounded-lg">
                <ClipboardList className="w-8 h-8 text-amber-600" />
              </div>
              <div>
                <p className="text-gray-600 text-sm">Total Assignments</p>
                <p className="text-3xl font-bold text-gray-900">{stats.assignments}</p>
              </div>
            </CardBody>
          </Card>
        </div>

        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-4">My Courses</h2>
          {courses.length === 0 ? (
            <Card>
              <CardBody className="text-center py-12">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No courses yet. Create your first course!</p>
              </CardBody>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => (
                <Card key={course.id} className="flex flex-col">
                  <CardHeader>
                    <h3 className="text-lg font-semibold text-gray-900">{course.title}</h3>
                  </CardHeader>
                  <CardBody className="flex-1">
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                      {course.description || 'No description'}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => navigate(`/teacher/course/${course.id}`)}
                        className="flex-1"
                      >
                        Manage
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditModal(course)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteCourse(course.id)}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editingCourse ? 'Edit Course' : 'Create New Course'}
      >
        <div className="space-y-4">
          <Input
            label="Course Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Introduction to Computer Science"
            required
          />

          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Course description..."
            rows={4}
          />

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={editingCourse ? handleUpdateCourse : handleCreateCourse}
              className="flex-1"
            >
              {editingCourse ? 'Update' : 'Create'}
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
