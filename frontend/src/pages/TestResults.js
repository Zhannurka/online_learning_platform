import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import './TestResults.css';

const TestResults = () => {
  const { testId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [results, setResults] = useState(location.state?.result || null);
  const [loading, setLoading] = useState(!location.state?.result);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!results) {
      fetchResults();
    }
  }, [testId]);

  const fetchResults = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:3000/api/tests/${testId}/results`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.length > 0) {
        setResults(response.data[0]); // Get most recent result
      } else {
        setError('No results found for this test');
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load results');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="test-results-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading results...</p>
        </div>
      </div>
    );
  }

  if (error || !results) {
    return (
      <div className="test-results-container">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error || 'No results available'}</p>
          <button onClick={() => navigate(-1)} className="btn btn-secondary">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const percentage = Math.round((results.score / results.max_score) * 100);
  const passed = results.passed;

  return (
    <div className="test-results-container">
      <div className="results-card">
        <div className="results-header">
          <div className={`score-badge ${passed ? 'passed' : 'failed'}`}>
            {passed ? '✓' : '✗'}
          </div>
          <h1>{passed ? 'Test Passed!' : 'Test Not Passed'}</h1>
          <p className="results-subtitle">
            {passed
              ? 'Congratulations! You have successfully passed the test.'
              : 'Unfortunately, you did not meet the passing score this time.'}
          </p>
        </div>

        <div className="score-display">
          <div className="score-circle">
            <svg viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="#e0e0e0"
                strokeWidth="20"
              />
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke={passed ? '#27ae60' : '#e74c3c'}
                strokeWidth="20"
                strokeDasharray={`${(percentage / 100) * 565.48} 565.48`}
                strokeLinecap="round"
                transform="rotate(-90 100 100)"
              />
            </svg>
            <div className="score-text">
              <div className="score-percentage">{percentage}%</div>
              <div className="score-label">Score</div>
            </div>
          </div>

          <div className="score-details">
            <div className="detail-item">
              <div className="detail-icon">📝</div>
              <div className="detail-content">
                <div className="detail-label">Points Earned</div>
                <div className="detail-value">
                  {results.score} / {results.max_score}
                </div>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon">🎯</div>
              <div className="detail-content">
                <div className="detail-label">Passing Score</div>
                <div className="detail-value">
                  {results.test?.passing_score || 70}%
                </div>
              </div>
            </div>

            <div className="detail-item">
              <div className="detail-icon">📅</div>
              <div className="detail-content">
                <div className="detail-label">Submitted At</div>
                <div className="detail-value">
                  {new Date(results.submitted_at).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {results.student_answers && results.student_answers.length > 0 && (
          <div className="answers-review">
            <h2>Answer Review</h2>
            <div className="answers-list">
              {results.student_answers.map((answer, index) => (
                <div
                  key={answer.id}
                  className={`answer-review-item ${
                    answer.is_correct ? 'correct' : 'incorrect'
                  }`}
                >
                  <div className="answer-review-header">
                    <div className="question-number">Question {index + 1}</div>
                    <div className={`answer-status ${answer.is_correct ? 'correct' : 'incorrect'}`}>
                      {answer.is_correct ? '✓ Correct' : '✗ Incorrect'}
                    </div>
                  </div>

                  <div className="answer-review-content">
                    <div className="question-text">
                      {answer.question?.question_text || 'Question text not available'}
                    </div>

                    <div className="your-answer">
                      <strong>Your Answer:</strong>
                      <span>
                        {answer.answer_text ||
                          answer.answer?.answer_text ||
                          'No answer provided'}
                      </span>
                    </div>

                    {!answer.is_correct && answer.question?.correct_answer && (
                      <div className="correct-answer">
                        <strong>Correct Answer:</strong>
                        <span>{answer.question.correct_answer}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="results-actions">
          <button
            className="btn btn-secondary"
            onClick={() => navigate('/student/courses')}
          >
            Back to Courses
          </button>

          {!passed && (
            <button
              className="btn btn-primary"
              onClick={() => navigate(`/tests/${testId}/take`)}
            >
              Retake Test
            </button>
          )}

          <button
            className="btn btn-success"
            onClick={() => window.print()}
          >
            Print Results
          </button>
        </div>
      </div>
    </div>
  );
};

export default TestResults;
