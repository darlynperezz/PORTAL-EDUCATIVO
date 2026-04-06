import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase, Evaluation, Question, Course } from '../../lib/supabase';
import Layout from '../../components/Layout';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Select from '../../components/ui/Select';
import Loading from '../../components/ui/Loading';
import { ArrowLeft, Plus, Trash2, CreditCard as Edit2, HelpCircle } from 'lucide-react';

export default function EvaluationManagement() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  const [evaluationuations, setEvaluations] = useState<Evaluation[]>([]);
  const [selectedEvaluation, setSelectedEvaluation] = useState<Evaluation | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEvalModal, setShowEvalModal] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [evaluationFormData, setEvalFormData] = useState({
    title: '',
    description: '',
    time_limit: 60,
    max_attempts: 1,
  });
  const [questionFormData, setQuestionFormData] = useState({
    question_text: '',
    question_type: 'multiple_choice' as 'multiple_choice' | 'true_false',
    options: ['', '', '', ''],
    correct_answer: '',
    points: 1,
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

    const { data: evaluationuationsData } = await supabase
      .from('evaluationuations')
      .select('*')
      .eq('course_id', courseId)
      .order('created_at', { ascending: false });

    if (courseData) setCourse(courseData);
    if (evaluationuationsData) setEvaluations(evaluationuationsData);

    setLoading(false);
  };

  const loadQuestions = async (evaluationuationId: string) => {
    const { data } = await supabase
      .from('questions')
      .select('*')
      .eq('evaluationuation_id', evaluationuationId)
      .order('id', { ascending: true });

    if (data) setQuestions(data);
  };

  const handleCreateEvaluation = async () => {
    try {
      await supabase.from('evaluationuations').insert({
        course_id: courseId,
        ...evaluationFormData,
      });

      setShowEvalModal(false);
      setEvalFormData({ title: '', description: '', time_limit: 60, max_attempts: 1 });
      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleDeleteEvaluation = async (evaluationId: string) => {
    if (!confirm('Delete this evaluationuation?')) return;

    try {
      await supabase.from('evaluationuations').delete().eq('id', evaluationId);
      loadData();
      if (selectedEvaluation?.id === evaluationId) {
        setSelectedEvaluation(null);
        setQuestions([]);
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleCreateQuestion = async () => {
    if (!selectedEvaluation) return;

    try {
      const options = questionFormData.question_type === 'true_false'
        ? ['True', 'False']
        : questionFormData.options.filter(o => o.trim());

      await supabase.from('questions').insert({
        evaluationuation_id: selectedEvaluation.id,
        question_text: questionFormData.question_text,
        question_type: questionFormData.question_type,
        options: options,
        correct_answer: questionFormData.correct_answer,
        points: questionFormData.points,
      });

      setShowQuestionModal(false);
      setQuestionFormData({
        question_text: '',
        question_type: 'multiple_choice',
        options: ['', '', '', ''],
        correct_answer: '',
        points: 1,
      });
      loadQuestions(selectedEvaluation.id);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('Delete this question?')) return;

    try {
      await supabase.from('questions').delete().eq('id', questionId);
      if (selectedEvaluation) {
        loadQuestions(selectedEvaluation.id);
      }
    } catch (error: any) {
      alert(error.message);
    }
  };

  const selectEvaluation = (evaluationuation: Evaluation) => {
    setSelectedEvaluation(evaluationuation);
    loadQuestions(evaluationuation.id);
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loading size="lg" text="Loading..." />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900">Evaluations</h1>
            <p className="text-gray-600">{course?.title}</p>
          </div>
          <Button onClick={() => setShowEvalModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create Evaluation
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Evaluations</h2>
            </CardHeader>
            <CardBody>
              {evaluationuations.length === 0 ? (
                <p className="text-gray-600 text-sm">No evaluationuations yet</p>
              ) : (
                <div className="space-y-2">
                  {evaluationuations.map((evaluation) => (
                    <div
                      key={evaluation.id}
                      className={`p-3 rounded-lg cursor-pointer transition-colors ${
                        selectedEvaluation?.id === evaluation.id
                          ? 'bg-blue-100 border border-blue-300'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                      onClick={() => selectEvaluation(evaluation)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm">{evaluation.title}</h3>
                          <p className="text-xs text-gray-600 mt-1">
                            {evaluation.time_limit} min • Max {evaluation.max_attempts} attempts
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteEvaluation(evaluation.id);
                          }}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <h2 className="text-xl font-semibold">Questions</h2>
              {selectedEvaluation && (
                <Button
                  size="sm"
                  onClick={() => setShowQuestionModal(true)}
                  className="flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </Button>
              )}
            </CardHeader>
            <CardBody>
              {!selectedEvaluation ? (
                <div className="text-center py-12">
                  <HelpCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-600">Select an evaluationuation to view questions</p>
                </div>
              ) : questions.length === 0 ? (
                <p className="text-gray-600 text-sm">No questions yet</p>
              ) : (
                <div className="space-y-3">
                  {questions.map((question, index) => (
                    <div key={question.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <p className="font-medium text-sm flex-1">
                          {index + 1}. {question.question_text}
                        </p>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteQuestion(question.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                      <div className="space-y-1 ml-4">
                        {question.options.map((option: string, i: number) => (
                          <p
                            key={i}
                            className={`text-xs ${
                              option === question.correct_answer
                                ? 'text-green-600 font-medium'
                                : 'text-gray-600'
                            }`}
                          >
                            {option} {option === question.correct_answer && '✓'}
                          </p>
                        ))}
                      </div>
                      <p className="text-xs text-gray-500 mt-2">{question.points} points</p>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <Modal
        isOpen={showEvalModal}
        onClose={() => setShowEvalModal(false)}
        title="Create Evaluation"
      >
        <div className="space-y-4">
          <Input
            label="Title"
            value={evaluationFormData.title}
            onChange={(e) => setEvalFormData({ ...evaluationFormData, title: e.target.value })}
            required
          />
          <Textarea
            label="Description"
            value={evaluationFormData.description}
            onChange={(e) => setEvalFormData({ ...evaluationFormData, description: e.target.value })}
            rows={3}
          />
          <Input
            label="Time Limit (minutes)"
            type="number"
            value={evaluationFormData.time_limit}
            onChange={(e) => setEvalFormData({ ...evaluationFormData, time_limit: parseInt(e.target.value) })}
            required
          />
          <Input
            label="Max Attempts"
            type="number"
            value={evaluationFormData.max_attempts}
            onChange={(e) => setEvalFormData({ ...evaluationFormData, max_attempts: parseInt(e.target.value) })}
            required
          />
          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowEvalModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleCreateEvaluation} className="flex-1">
              Create
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showQuestionModal}
        onClose={() => setShowQuestionModal(false)}
        title="Add Question"
      >
        <div className="space-y-4">
          <Textarea
            label="Question"
            value={questionFormData.question_text}
            onChange={(e) => setQuestionFormData({ ...questionFormData, question_text: e.target.value })}
            rows={3}
            required
          />
          <Select
            label="Type"
            value={questionFormData.question_type}
            onChange={(e) => setQuestionFormData({
              ...questionFormData,
              question_type: e.target.value as any,
              options: e.target.value === 'true_false' ? ['True', 'False'] : ['', '', '', ''],
            })}
            options={[
              { value: 'multiple_choice', label: 'Multiple Choice' },
              { value: 'true_false', label: 'True/False' },
            ]}
          />
          {questionFormData.question_type === 'multiple_choice' && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">Options</label>
              {questionFormData.options.map((option, i) => (
                <Input
                  key={i}
                  placeholder={`Option ${i + 1}`}
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...questionFormData.options];
                    newOptions[i] = e.target.value;
                    setQuestionFormData({ ...questionFormData, options: newOptions });
                  }}
                />
              ))}
            </div>
          )}
          <Input
            label="Correct Answer"
            value={questionFormData.correct_answer}
            onChange={(e) => setQuestionFormData({ ...questionFormData, correct_answer: e.target.value })}
            placeholder={questionFormData.question_type === 'true_false' ? 'True or False' : 'Exact answer'}
            required
          />
          <Input
            label="Points"
            type="number"
            value={questionFormData.points}
            onChange={(e) => setQuestionFormData({ ...questionFormData, points: parseInt(e.target.value) })}
            required
          />
          <div className="flex gap-3 pt-4">
            <Button variant="secondary" onClick={() => setShowQuestionModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleCreateQuestion} className="flex-1">
              Add
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
}
