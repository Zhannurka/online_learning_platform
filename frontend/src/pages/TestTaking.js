import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './TestTaking.css';

const TestTaking = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  useEffect(() => {
    fetchTest();
  }, [testId]);

  const fetchTest = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:3000/api/tests/${testId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTest(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load test');
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, answerId, answerText = null) => {
    setAnswers({
      ...answers,
      [questionId]: answerText !== null ? answerText : answerId,
    });
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:3000/api/tests/${testId}/submit`,
        { answers },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      navigate(`/tests/${testId}/results`, {
        state: { result: response.data }
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit test');
      setSubmitting(false);
    }
  };

  const getAnsweredCount = () => {
    return Object.keys(answers).length;
  };

  const isQuestionAnswered = (questionId) => {
    return answers.hasOwnProperty(questionId);
  };

  if (loading) {
    return (
      <div className="test-taking-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading test...</p>
        </div>
      </div>
    );
  }

  if (error && !test) {
    return (
      <div className="test-taking-container">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate(-1)} className="btn btn-secondary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const currentQ = test.questions[currentQuestion];
  const totalQuestions = test.questions.length;
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  return (
    <div className="test-taking-container">
      <div className="test-header">
        <div className="test-info">
          <h1>{test.title}</h1>
          <p className="test-description">{test.description}</p>
          <div className="test-meta">
            <span className="badge badge-primary">
              Passing Score: {test.passing_score}%
            </span>
            <span className="badge badge-info">
              {totalQuestions} Questions
            </span>
          </div>
        </div>

        <div className="test-progress">
          <div className="progress-header">
            <span>Question {currentQuestion + 1} of {totalQuestions}</span>
            <span>{getAnsweredCount()} / {totalQuestions} answered</span>
          </div>
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="test-body">
        <div className="question-navigation">
          <h3>Questions</h3>
          <div className="question-grid">
            {test.questions.map((q, index) => (
              <button
                key={q.id}
                className={`question-nav-btn ${
                  currentQuestion === index ? 'active' : ''
                } ${isQuestionAnswered(q.id) ? 'answered' : ''}`}
                onClick={() => setCurrentQuestion(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="question-content">
          <div className="question-header">
            <h2>Question {currentQuestion + 1}</h2>
            <span className="question-points">
              {currentQ.points} {currentQ.points === 1 ? 'point' : 'points'}
            </span>
          </div>

          <div className="question-text">
            {currentQ.question_text}
          </div>

          <div className="answers-container">
            {currentQ.question_type === 'multiple_choice' && (
              <div className="multiple-choice">
                {currentQ.answers.map((answer) => (
                  <label key={answer.id} className="answer-option">
                    <input
                      type="radio"
                      name={`question-${currentQ.id}`}
                      checked={answers[currentQ.id] === answer.id}
                      onChange={() => handleAnswerChange(currentQ.id, answer.id)}
                    />
                    <span className="answer-text">{answer.answer_text}</span>
                  </label>
                ))}
              </div>
            )}

            {currentQ.question_type === 'true_false' && (
              <div className="true-false">
                {currentQ.answers.map((answer) => (
                  <label key={answer.id} className="answer-option">
                    <input
                      type="radio"
                      name={`question-${currentQ.id}`}
                      checked={answers[currentQ.id] === answer.id}
                      onChange={() => handleAnswerChange(currentQ.id, answer.id)}
                    />
                    <span className="answer-text">{answer.answer_text}</span>
                  </label>
                ))}
              </div>
            )}

            {currentQ.question_type === 'short_answer' && (
              <div className="short-answer">
                <textarea
                  className="answer-textarea"
                  placeholder="Type your answer here..."
                  value={answers[currentQ.id] || ''}
                  onChange={(e) =>
                    handleAnswerChange(currentQ.id, null, e.target.value)
                  }
                  rows="6"
                />
              </div>
            )}
          </div>

          <div className="question-navigation-buttons">
            <button
              className="btn btn-secondary"
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
            >
              ← Previous
            </button>

            {currentQuestion < totalQuestions - 1 ? (
              <button
                className="btn btn-primary"
                onClick={() =>
                  setCurrentQuestion(Math.min(totalQuestions - 1, currentQuestion + 1))
                }
              >
                Next →
              </button>
            ) : (
              <button
                className="btn btn-success"
                onClick={() => setShowConfirmDialog(true)}
              >
                Submit Test
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="error-banner">
          <p>{error}</p>
          <button onClick={() => setError('')}>×</button>
        </div>
      )}

      {showConfirmDialog && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2>Submit Test?</h2>
            <p>
              You have answered {getAnsweredCount()} out of {totalQuestions}{' '}
              questions.
            </p>
            {getAnsweredCount() < totalQuestions && (
              <p className="warning-text">
                Warning: You have unanswered questions. They will be marked as
                incorrect.
              </p>
            )}
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => setShowConfirmDialog(false)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                className="btn btn-success"
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Confirm Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TestTaking;
