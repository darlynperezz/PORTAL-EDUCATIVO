import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { supabase, Evaluation, Question } from '../../lib/supabase';
import Layout from '../../components/Layout';
import Card, { CardBody, CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Loading from '../../components/ui/Loading';
import { ArrowLeft, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function TakeEvaluation() {
  const { evaluationId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [maxScore, setMaxScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    loadData();
  }, [evaluationId]);

  useEffect(() => {
    if (timeLeft > 0 && !submitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !submitted && questions.length > 0) {
      handleSubmit();
    }
  }, [timeLeft, submitted, questions]);

  const loadData = async () => {
    if (!evaluationId) return;

    setLoading(true);

    const { data: evaluationData } = await supabase
      .from('evaluations')
      .select('*')
      .eq('id', evaluationId)
      .single();

    const { data: questionsData } = await supabase
      .from('questions')
      .select('*')
      .eq('evaluation_id', evaluationId)
      .order('id', { ascending: true });

    if (evaluationData) {
      setEvaluation(evaluationData);
      setTimeLeft(evaluationData.time_limit * 60);
    }

    if (questionsData) {
      setQuestions(questionsData);
      const total = questionsData.reduce((sum, q) => sum + q.points, 0);
      setMaxScore(total);
    }

    setLoading(false);
  };

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = async () => {
    if (!user || !evaluation) return;

    let calculatedScore = 0;

    questions.forEach((question) => {
      const userAnswer = answers[question.id];
      if (userAnswer === question.correct_answer) {
        calculatedScore += question.points;
      }
    });

    try {
      await supabase.from('evaluation_attempts').insert({
        evaluation_id: evaluation.id,
        student_id: user.id,
        answers: answers,
        score: calculatedScore,
        max_score: maxScore,
      });

      setScore(calculatedScore);
      setSubmitted(true);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loading size="lg" text="Loading evaluation..." />
        </div>
      </Layout>
    );
  }

  if (!evaluation) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600">Evaluation not found</p>
        </div>
      </Layout>
    );
  }

  if (submitted) {
    const percentage = (score / maxScore) * 100;

    return (
      <Layout>
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardBody className="text-center py-12">
              <div className="flex items-center justify-center mb-6">
                {percentage >= 60 ? (
                  <div className="bg-green-100 p-4 rounded-full">
                    <CheckCircle className="w-16 h-16 text-green-600" />
                  </div>
                ) : (
                  <div className="bg-red-100 p-4 rounded-full">
                    <XCircle className="w-16 h-16 text-red-600" />
                  </div>
                )}
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Evaluation Complete!
              </h1>

              <div className="my-8">
                <p className="text-gray-600 mb-2">Your Score</p>
                <p className="text-5xl font-bold text-gray-900 mb-2">
                  {score}/{maxScore}
                </p>
                <p className="text-2xl text-gray-600">{percentage.toFixed(1)}%</p>
              </div>

              <div className="space-y-3 mb-8">
                {questions.map((question, index) => {
                  const userAnswer = answers[question.id];
                  const isCorrect = userAnswer === question.correct_answer;

                  return (
                    <div
                      key={question.id}
                      className={`p-4 rounded-lg text-left ${
                        isCorrect ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                      }`}
                    >
                      <div className="flex items-start gap-2 mb-2">
                        {isCorrect ? (
                          <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {index + 1}. {question.question_text}
                          </p>
                          <p className={`text-sm mt-1 ${isCorrect ? 'text-green-700' : 'text-red-700'}`}>
                            Your answer: {userAnswer || 'Not answered'}
                          </p>
                          {!isCorrect && (
                            <p className="text-sm text-gray-600 mt-1">
                              Correct answer: {question.correct_answer}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Button onClick={() => navigate(-1)}>
                Back to Course
              </Button>
            </CardBody>
          </Card>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{evaluation.title}</h1>
              <p className="text-gray-600">{evaluation.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-amber-100 px-4 py-2 rounded-lg">
            <Clock className="w-5 h-5 text-amber-600" />
            <span className="font-semibold text-amber-900">{formatTime(timeLeft)}</span>
          </div>
        </div>

        <Card>
          <CardBody className="space-y-6">
            {questions.map((question, index) => (
              <div key={question.id} className="pb-6 border-b border-gray-200 last:border-0">
                <p className="font-semibold text-gray-900 mb-3">
                  {index + 1}. {question.question_text}
                  <span className="text-sm text-gray-600 ml-2">({question.points} points)</span>
                </p>

                <div className="space-y-2">
                  {question.options.map((option: string, i: number) => (
                    <label
                      key={i}
                      className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                        answers[question.id] === option
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option}
                        checked={answers[question.id] === option}
                        onChange={(e) => handleAnswer(question.id, e.target.value)}
                        className="w-4 h-4 text-blue-600"
                      />
                      <span className="text-gray-900">{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <div className="flex justify-end">
          <Button
            onClick={handleSubmit}
            disabled={Object.keys(answers).length !== questions.length}
            size="lg"
          >
            Submit Evaluation
          </Button>
        </div>
      </div>
    </Layout>
  );
}
