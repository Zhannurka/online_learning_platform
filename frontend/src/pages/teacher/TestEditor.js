import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './TestEditor.css';

const TestEditor = () => {
  const { testId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const isEditMode = !!testId;

  const [test, setTest] = useState({
    title: '',
    description: '',
    passing_score: 70,
    course_id: location.state?.course?.id || '',
    lesson_id: null,
  });

  const [questions, setQuestions] = useState([
    {
      id: Date.now(),
      question_text: '',
      question_type: 'multiple_choice',
      points: 1,
      answers: [
        { id: Date.now() + 1, answer_text: '', is_correct: false },
        { id: Date.now() + 2, answer_text: '', is_correct: false },
      ],
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (isEditMode) {
      fetchTest();
    }
  }, [testId]);

  const fetchTest = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:3000/api/tests/${testId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setTest({
        title: response.data.title,
        description: response.data.description,
        passing_score: response.data.passing_score,
        course_id: response.data.course_id,
        lesson_id: response.data.lesson_id,
      });

      if (response.data.questions && response.data.questions.length > 0) {
        setQuestions(response.data.questions);
      }

      setLoading(false);
    } catch (err) {
      setError('Failed to load test');
      setLoading(false);
    }
  };

  const handleTestChange = (field, value) => {
    setTest({ ...test, [field]: value });
  };

  const handleQuestionChange = (questionIndex, field, value) => {
    const newQuestions = [...questions];
    newQuestions[questionIndex][field] = value;

    // Adjust answers based on question type
    if (field === 'question_type') {
      if (value === 'true_false') {
        newQuestions[questionIndex].answers = [
          { id: Date.now(), answer_text: 'True', is_correct: false },
          { id: Date.now() + 1, answer_text: 'False', is_correct: false },
        ];
      } else if (value === 'short_answer') {
        newQuestions[questionIndex].answers = [];
      } else if (
        value === 'multiple_choice' &&
        newQuestions[questionIndex].answers.length === 0
      ) {
        newQuestions[questionIndex].answers = [
          { id: Date.now(), answer_text: '', is_correct: false },
          { id: Date.now() + 1, answer_text: '', is_correct: false },
        ];
      }
    }

    setQuestions(newQuestions);
  };

  const handleAnswerChange = (questionIndex, answerIndex, field, value) => {
    const newQuestions = [...questions];
    newQuestions[questionIndex].answers[answerIndex][field] = value;

    // For multiple choice/true-false, only one answer can be correct
    if (field === 'is_correct' && value === true) {
      newQuestions[questionIndex].answers.forEach((answer, idx) => {
        if (idx !== answerIndex) {
          answer.is_correct = false;
        }
      });
    }

    setQuestions(newQuestions);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now(),
        question_text: '',
        question_type: 'multiple_choice',
        points: 1,
        answers: [
          { id: Date.now() + 1, answer_text: '', is_correct: false },
          { id: Date.now() + 2, answer_text: '', is_correct: false },
        ],
      },
    ]);
  };

  const removeQuestion = (questionIndex) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, idx) => idx !== questionIndex));
    } else {
      alert('A test must have at least one question');
    }
  };

  const addAnswer = (questionIndex) => {
    const newQuestions = [...questions];
    newQuestions[questionIndex].answers.push({
      id: Date.now(),
      answer_text: '',
      is_correct: false,
    });
    setQuestions(newQuestions);
  };

  const removeAnswer = (questionIndex, answerIndex) => {
    const newQuestions = [...questions];
    if (newQuestions[questionIndex].answers.length > 2) {
      newQuestions[questionIndex].answers = newQuestions[
        questionIndex
      ].answers.filter((_, idx) => idx !== answerIndex);
      setQuestions(newQuestions);
    } else {
      alert('A question must have at least 2 answers');
    }
  };

  const validateTest = () => {
    if (!test.title.trim()) {
      setError('Test title is required');
      return false;
    }

    if (!test.course_id) {
      setError('Course is required');
      return false;
    }

    if (test.passing_score < 0 || test.passing_score > 100) {
      setError('Passing score must be between 0 and 100');
      return false;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.question_text.trim()) {
        setError(`Question ${i + 1} text is required`);
        return false;
      }

      if (q.question_type !== 'short_answer') {
        if (q.answers.length < 2) {
          setError(`Question ${i + 1} must have at least 2 answers`);
          return false;
        }

        const hasCorrect = q.answers.some((a) => a.is_correct);
        if (!hasCorrect) {
          setError(`Question ${i + 1} must have at least one correct answer`);
          return false;
        }

        for (let j = 0; j < q.answers.length; j++) {
          if (!q.answers[j].answer_text.trim()) {
            setError(
              `Question ${i + 1}, Answer ${j + 1} text is required`
            );
            return false;
          }
        }
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validateTest()) {
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const payload = {
        ...test,
        questions: questions.map((q, index) => ({
          question_text: q.question_text,
          question_type: q.question_type,
          points: q.points,
          order_number: index + 1,
          answers: q.answers.map((a) => ({
            answer_text: a.answer_text,
            is_correct: a.is_correct,
          })),
        })),
      };

      const response = await axios.post(
        'http://localhost:3000/api/tests',
        payload,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setSuccess('Test saved successfully!');
      setTimeout(() => {
        navigate('/teacher/tests');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save test');
      setLoading(false);
    }
  };

  return (
    <div className="test-editor-container">
      <div className="editor-header">
        <button className="back-button" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h1>{isEditMode ? 'Edit Test' : 'Create New Test'}</h1>
      </div>

      <form onSubmit={handleSubmit} className="editor-form">
        {error && (
          <div className="alert alert-error">
            <span>⚠️ {error}</span>
            <button type="button" onClick={() => setError('')}>
              ×
            </button>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <span>✓ {success}</span>
          </div>
        )}

        <div className="form-section">
          <h2>Test Information</h2>

          <div className="form-grid">
            <div className="form-group">
              <label>Test Title *</label>
              <input
                type="text"
                value={test.title}
                onChange={(e) => handleTestChange('title', e.target.value)}
                placeholder="Enter test title"
                required
              />
            </div>

            <div className="form-group">
              <label>Passing Score (%) *</label>
              <input
                type="number"
                min="0"
                max="100"
                value={test.passing_score}
                onChange={(e) =>
                  handleTestChange('passing_score', parseInt(e.target.value))
                }
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={test.description}
              onChange={(e) => handleTestChange('description', e.target.value)}
              placeholder="Enter test description"
              rows="3"
            />
          </div>
        </div>

        <div className="form-section">
          <div className="section-header">
            <h2>Questions ({questions.length})</h2>
            <button
              type="button"
              className="btn btn-primary"
              onClick={addQuestion}
            >
              + Add Question
            </button>
          </div>

          <div className="questions-list">
            {questions.map((question, qIndex) => (
              <div key={question.id} className="question-card">
                <div className="question-card-header">
                  <h3>Question {qIndex + 1}</h3>
                  <button
                    type="button"
                    className="btn-remove"
                    onClick={() => removeQuestion(qIndex)}
                    disabled={questions.length === 1}
                  >
                    🗑️
                  </button>
                </div>

                <div className="form-group">
                  <label>Question Text *</label>
                  <textarea
                    value={question.question_text}
                    onChange={(e) =>
                      handleQuestionChange(qIndex, 'question_text', e.target.value)
                    }
                    placeholder="Enter your question"
                    rows="3"
                    required
                  />
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label>Question Type *</label>
                    <select
                      value={question.question_type}
                      onChange={(e) =>
                        handleQuestionChange(qIndex, 'question_type', e.target.value)
                      }
                    >
                      <option value="multiple_choice">Multiple Choice</option>
                      <option value="true_false">True/False</option>
                      <option value="short_answer">Short Answer</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Points *</label>
                    <input
                      type="number"
                      min="1"
                      value={question.points}
                      onChange={(e) =>
                        handleQuestionChange(
                          qIndex,
                          'points',
                          parseInt(e.target.value)
                        )
                      }
                      required
                    />
                  </div>
                </div>

                {question.question_type !== 'short_answer' && (
                  <div className="answers-section">
                    <div className="answers-header">
                      <h4>Answers</h4>
                      {question.question_type === 'multiple_choice' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => addAnswer(qIndex)}
                        >
                          + Add Answer
                        </button>
                      )}
                    </div>

                    <div className="answers-list">
                      {question.answers.map((answer, aIndex) => (
                        <div key={answer.id} className="answer-item">
                          <div className="answer-checkbox">
                            <input
                              type="checkbox"
                              checked={answer.is_correct}
                              onChange={(e) =>
                                handleAnswerChange(
                                  qIndex,
                                  aIndex,
                                  'is_correct',
                                  e.target.checked
                                )
                              }
                            />
                            <label>Correct</label>
                          </div>

                          <input
                            type="text"
                            className="answer-input"
                            value={answer.answer_text}
                            onChange={(e) =>
                              handleAnswerChange(
                                qIndex,
                                aIndex,
                                'answer_text',
                                e.target.value
                              )
                            }
                            placeholder={`Answer ${aIndex + 1}`}
                            required
                          />

                          {question.question_type === 'multiple_choice' && (
                            <button
                              type="button"
                              className="btn-remove-small"
                              onClick={() => removeAnswer(qIndex, aIndex)}
                              disabled={question.answers.length <= 2}
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {question.question_type === 'short_answer' && (
                  <div className="short-answer-note">
                    <p>
                      <strong>Note:</strong> Short answer questions require manual
                      grading by the teacher.
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(-1)}
            disabled={loading}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-success" disabled={loading}>
            {loading ? 'Saving...' : isEditMode ? 'Update Test' : 'Create Test'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TestEditor;
