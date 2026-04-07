import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase, Assignment, Submission, Profile } from '../../lib/supabase';
import Layout from '../../components/Layout';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Loading from '../../components/ui/Loading';
import { ArrowLeft, CheckCircle, Clock, FileText, Download } from 'lucide-react';

export default function SubmissionsView() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<(Submission & { student: Profile })[]>([]);
  const [loading, setLoading] = useState(true);
  const [gradingModal, setGradingModal] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [gradeData, setGradeData] = useState({
    grade: 0,
    feedback: '',
  });

  useEffect(() => {
    loadData();
  }, [assignmentId]);

  const loadData = async () => {
    if (!assignmentId) return;

    setLoading(true);

    const { data: assignmentData } = await supabase
      .from('assignments')
      .select('*')
      .eq('id', assignmentId)
      .single();

    const { data: submissionsData } = await supabase
      .from('submissions')
      .select(`
        *,
        student:profiles!submissions_student_id_fkey(*)
      `)
      .eq('assignment_id', assignmentId)
      .order('submitted_at', { ascending: false });

    if (assignmentData) setAssignment(assignmentData);
    if (submissionsData) setSubmissions(submissionsData as any);

    setLoading(false);
  };

  const openGradingModal = (submission: Submission) => {
    setSelectedSubmission(submission);
    setGradeData({
      grade: submission.grade || 0,
      feedback: submission.feedback || '',
    });
    setGradingModal(true);
  };

  const handleGrade = async () => {
    if (!selectedSubmission) return;

    try {
      await supabase
        .from('submissions')
        .update({
          grade: gradeData.grade,
          feedback: gradeData.feedback,
        })
        .eq('id', selectedSubmission.id);

      setGradingModal(false);
      setSelectedSubmission(null);
      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loading size="lg" text="Loading submissions..." />
        </div>
      </Layout>
    );
  }

  if (!assignment) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600">Assignment not found</p>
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
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">{assignment.title}</h1>
            <p className="text-gray-600 mt-1">
              Due: {new Date(assignment.due_date).toLocaleString()}
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-gray-900">
              Submissions ({submissions.length})
            </h2>
          </CardHeader>
          <CardBody>
            {submissions.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600">No submissions yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {submissions.map((submission) => (
                  <div
                    key={submission.id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {submission.student.full_name}
                        </h3>
                        <p className="text-sm text-gray-600">
                          Submitted: {new Date(submission.submitted_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {submission.grade !== null ? (
                          <div className="flex items-center gap-1 bg-green-100 px-3 py-1 rounded-full">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-sm font-medium text-green-700">
                              {submission.grade}/{assignment.max_grade}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 bg-amber-100 px-3 py-1 rounded-full">
                            <Clock className="w-4 h-4 text-amber-600" />
                            <span className="text-sm font-medium text-amber-700">
                              Pending
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mb-3">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {submission.content}
                      </p>
                      {submission.file_url && (
                        <a
                          href={submission.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-700 mt-3 p-2 bg-blue-50 rounded hover:bg-blue-100 transition-colors inline-flex"
                        >
                          <Download className="w-4 h-4" />
                          View attached file
                        </a>
                      )}
                    </div>

                    {submission.feedback && (
                      <div className="mb-3 p-3 bg-blue-50 rounded-lg">
                        <p className="text-sm font-medium text-blue-900 mb-1">Feedback:</p>
                        <p className="text-sm text-blue-800">{submission.feedback}</p>
                      </div>
                    )}

                    <Button
                      size="sm"
                      onClick={() => openGradingModal(submission)}
                    >
                      {submission.grade !== null ? 'Update Grade' : 'Grade Submission'}
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <Modal
        isOpen={gradingModal}
        onClose={() => setGradingModal(false)}
        title="Grade Submission"
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-2">
              Student: {(selectedSubmission as any)?.student?.full_name}
            </p>
            <p className="text-sm text-gray-600">
              Max Grade: {assignment.max_grade}
            </p>
          </div>

          <Input
            label="Grade"
            type="number"
            min="0"
            max={assignment.max_grade}
            value={gradeData.grade}
            onChange={(e) => setGradeData({ ...gradeData, grade: parseInt(e.target.value) || 0 })}
            required
          />

          <Textarea
            label="Feedback"
            value={gradeData.feedback}
            onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
            placeholder="Provide feedback to the student..."
            rows={4}
          />

          <div className="flex gap-3 pt-4">
            <Button
              variant="secondary"
              onClick={() => setGradingModal(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button onClick={handleGrade} className="flex-1">
              Save Grade
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
