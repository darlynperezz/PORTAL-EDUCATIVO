import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Course, Assignment, Evaluation, Submission } from '../../lib/supabase';
import Layout from '../../components/Layout';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Textarea from '../../components/ui/Textarea';
import Loading from '../../components/ui/Loading';
import { ArrowLeft, FileText, BookOpen, Calendar, CheckCircle, Clock, Upload, X, Download } from 'lucide-react';

export default function CourseView() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSubmissionModal, setShowSubmissionModal] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissionContent, setSubmissionContent] = useState('');
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadData();
  }, [courseId, user]);

  const loadData = async () => {
    if (!courseId || !user) return;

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

    const { data: evaluationsData } = await supabase
      .from('evaluations')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });

    const { data: submissionsData } = await supabase
      .from('submissions')
      .select('*')
      .eq('student_id', user.id);

    if (courseData) setCourse(courseData);
    if (assignmentsData) setAssignments(assignmentsData);
    if (evaluationsData) setEvaluations(evaluationsData);
    if (submissionsData) setSubmissions(submissionsData);

    setLoading(false);
  };

  const getSubmission = (assignmentId: string) => {
    return submissions.find(s => s.assignment_id === assignmentId);
  };

  const openSubmissionModal = (assignment: Assignment) => {
    const existingSubmission = getSubmission(assignment.id);
    setSelectedAssignment(assignment);
    setSubmissionContent(existingSubmission?.content || '');
    setSubmissionFile(null);
    setShowSubmissionModal(true);
  };

  const handleSubmit = async () => {
    if (!selectedAssignment || !user) return;

    const existingSubmission = getSubmission(selectedAssignment.id);

    try {
      setUploading(true);
      let fileUrl: string | undefined;

      // Upload file if selected
      if (submissionFile) {
        const fileName = `${user.id}/${selectedAssignment.id}/${Date.now()}_${submissionFile.name}`;
        const { data, error } = await supabase.storage
          .from('submissions')
          .upload(fileName, submissionFile);

        if (error) throw error;
        fileUrl = supabase.storage.from('submissions').getPublicUrl(fileName).data.publicUrl;
      }

      if (existingSubmission) {
        await supabase
          .from('submissions')
          .update({
            content: submissionContent,
            ...(fileUrl && { file_url: fileUrl }),
          })
          .eq('id', existingSubmission.id);
      } else {
        await supabase.from('submissions').insert({
          assignment_id: selectedAssignment.id,
          student_id: user.id,
          content: submissionContent,
          ...(fileUrl && { file_url: fileUrl }),
        });
      }

      setShowSubmissionModal(false);
      setSubmissionContent('');
      setSubmissionFile(null);
      loadData();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setUploading(false);
    }
  };

  const takeEvaluation = (evaluationId: string) => {
    navigate(`/student/evaluation/${evaluationId}`);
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
          <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
            <p className="text-gray-600 mt-1">{course.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h2 className="text-lg font-semibold text-gray-900">Assignments</h2>
              </div>
            </CardHeader>
            <CardBody>
              {assignments.length === 0 ? (
                <p className="text-gray-600 text-sm">No assignments yet</p>
              ) : (
                <div className="space-y-3">
                  {assignments.map((assignment) => {
                    const submission = getSubmission(assignment.id);
                    const isPastDue = new Date(assignment.due_date) < new Date();

                    return (
                      <div
                        key={assignment.id}
                        className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{assignment.title}</h3>
                          {submission ? (
                            submission.grade !== null ? (
                              <div className="flex items-center gap-1 bg-green-100 px-2 py-1 rounded-full">
                                <CheckCircle className="w-3 h-3 text-green-600" />
                                <span className="text-xs font-medium text-green-700">
                                  {submission.grade}/{assignment.max_grade}
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 bg-blue-100 px-2 py-1 rounded-full">
                                <Clock className="w-3 h-3 text-blue-600" />
                                <span className="text-xs font-medium text-blue-700">
                                  Submitted
                                </span>
                              </div>
                            )
                          ) : (
                            <div className="flex items-center gap-1 bg-amber-100 px-2 py-1 rounded-full">
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span className="text-xs font-medium text-amber-700">
                                Pending
                              </span>
                            </div>
                          )}
                        </div>

                        <p className="text-sm text-gray-600 mb-2">{assignment.description}</p>

                        <div className="flex items-center gap-2 text-xs text-gray-600 mb-3">
                          <Calendar className="w-3 h-3" />
                          <span>Due: {new Date(assignment.due_date).toLocaleString()}</span>
                        </div>

                        {submission?.feedback && (
                          <div className="mb-3 p-2 bg-blue-50 rounded text-xs">
                            <p className="font-medium text-blue-900">Feedback:</p>
                            <p className="text-blue-800 mt-1">{submission.feedback}</p>
                          </div>
                        )}

                        {submission?.file_url && (
                          <div className="mb-3">
                            <a
                              href={submission.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-2 text-xs text-blue-600 hover:text-blue-700 p-2 bg-blue-50 rounded hover:bg-blue-100 transition-colors inline-flex"
                            >
                              <Download className="w-3 h-3" />
                              View your submission file
                            </a>
                          </div>
                        )}

                        {!isPastDue && (
                          <Button
                            size="sm"
                            onClick={() => openSubmissionModal(assignment)}
                            disabled={isPastDue}
                          >
                            {submission ? 'Update Submission' : 'Submit Assignment'}
                          </Button>
                        )}
                        {isPastDue && !submission && (
                          <p className="text-xs text-red-600">Submission closed</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-green-600" />
                <h2 className="text-lg font-semibold text-gray-900">Evaluations</h2>
              </div>
            </CardHeader>
            <CardBody>
              {evaluations.length === 0 ? (
                <p className="text-gray-600 text-sm">No evaluations yet</p>
              ) : (
                <div className="space-y-3">
                  {evaluations.map((evaluation) => (
                    <div
                      key={evaluation.id}
                      className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <h3 className="font-semibold text-gray-900 mb-2">{evaluation.title}</h3>
                      <p className="text-sm text-gray-600 mb-3">{evaluation.description}</p>

                      <div className="flex items-center justify-between text-xs text-gray-600 mb-3">
                        <span>Time: {evaluation.time_limit} minutes</span>
                        <span>Attempts: {evaluation.max_attempts}</span>
                      </div>

                      <Button
                        size="sm"
                        onClick={() => takeEvaluation(evaluation.id)}
                      >
                        Take Evaluation
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={showSubmissionModal}
        onClose={() => setShowSubmissionModal(false)}
        title={`Submit: ${selectedAssignment?.title}`}
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">
              Due: {selectedAssignment && new Date(selectedAssignment.due_date).toLocaleString()}
            </p>
            <p className="text-sm text-gray-700">{selectedAssignment?.description}</p>
          </div>

          <Textarea
            label="Your Submission"
            value={submissionContent}
            onChange={(e) => setSubmissionContent(e.target.value)}
            placeholder="Enter your assignment submission here..."
            rows={6}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Attach File (Optional)
            </label>
            {submissionFile ? (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-900">{submissionFile.name}</span>
                </div>
                <button
                  onClick={() => setSubmissionFile(null)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-gray-400 transition-colors">
                <Upload className="w-4 h-4 text-gray-600" />
                <span className="text-sm text-gray-600">Click to upload a file</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setSubmissionFile(e.target.files[0]);
                    }
                  }}
                />
              </label>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setShowSubmissionModal(false)}
              className="flex-1"
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit} 
              className="flex-1"
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Submit'}
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
