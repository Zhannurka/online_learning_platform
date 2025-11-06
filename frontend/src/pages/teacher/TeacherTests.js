import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './TeacherTests.css';

const TeacherTests = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchTests();
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:3000/api/courses', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCourses(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to load courses');
      setLoading(false);
    }
  };

  const fetchTests = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:3000/api/courses/${selectedCourse.id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTests(response.data.tests || []);
    } catch (err) {
      setError('Failed to load tests');
    }
  };

  const handleCreateTest = () => {
    if (!selectedCourse) {
      alert('Please select a course first');
      return;
    }
    navigate('/teacher/tests/create', { state: { course: selectedCourse } });
  };

  const handleEditTest = (testId) => {
    navigate(`/teacher/tests/edit/${testId}`, {
      state: { course: selectedCourse },
    });
  };

  const handleDeleteTest = async (testId, testTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${testTitle}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:3000/api/tests/${testId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTests(tests.filter(test => test.id !== testId));
      alert('Test deleted successfully');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete test');
    }
  };

  if (loading) {
    return (
      <div className="teacher-tests-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="teacher-tests-container">
      <div className="page-header">
        <h1>Test Management</h1>
        <p>Create and manage tests for your courses</p>
      </div>

      <div className="content-grid">
        <div className="sidebar">
          <div className="sidebar-header">
            <h2>Your Courses</h2>
          </div>

          <div className="courses-list">
            {courses.length === 0 ? (
              <div className="empty-state">
                <p>No courses available</p>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate('/teacher/courses')}
                >
                  Create Course
                </button>
              </div>
            ) : (
              courses.map((course) => (
                <div
                  key={course.id}
                  className={`course-item ${
                    selectedCourse?.id === course.id ? 'active' : ''
                  }`}
                  onClick={() => setSelectedCourse(course)}
                >
                  <h3>{course.title}</h3>
                  <p>{course.category}</p>
                  <span className="test-count">
                    {course.tests?.length || 0} tests
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="main-content">
          {!selectedCourse ? (
            <div className="empty-state">
              <div className="empty-icon">📚</div>
              <h2>Select a Course</h2>
              <p>Choose a course from the left to view and manage its tests</p>
            </div>
          ) : (
            <>
              <div className="content-header">
                <div>
                  <h2>{selectedCourse.title}</h2>
                  <p>Manage tests for this course</p>
                </div>
                <button className="btn btn-primary" onClick={handleCreateTest}>
                  + Create New Test
                </button>
              </div>

              {error && (
                <div className="error-banner">
                  <p>{error}</p>
                  <button onClick={() => setError('')}>×</button>
                </div>
              )}

              {tests.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📝</div>
                  <h2>No Tests Yet</h2>
                  <p>Create your first test for this course</p>
                  <button className="btn btn-primary" onClick={handleCreateTest}>
                    Create Test
                  </button>
                </div>
              ) : (
                <div className="tests-grid">
                  {tests.map((test) => (
                    <div key={test.id} className="test-card">
                      <div className="test-card-header">
                        <h3>{test.title}</h3>
                        <span className="passing-score-badge">
                          {test.passing_score}% to pass
                        </span>
                      </div>

                      <p className="test-description">{test.description}</p>

                      <div className="test-stats">
                        <div className="stat-item">
                          <div className="stat-icon">❓</div>
                          <div>
                            <div className="stat-value">
                              {test.questions?.length || 0}
                            </div>
                            <div className="stat-label">Questions</div>
                          </div>
                        </div>

                        <div className="stat-item">
                          <div className="stat-icon">⭐</div>
                          <div>
                            <div className="stat-value">
                              {test.questions?.reduce(
                                (sum, q) => sum + (q.points || 1),
                                0
                              ) || 0}
                            </div>
                            <div className="stat-label">Total Points</div>
                          </div>
                        </div>

                        <div className="stat-item">
                          <div className="stat-icon">👥</div>
                          <div>
                            <div className="stat-value">
                              {test.attempts_count || 0}
                            </div>
                            <div className="stat-label">Attempts</div>
                          </div>
                        </div>
                      </div>

                      <div className="test-card-actions">
                        <button
                          className="btn btn-secondary"
                          onClick={() => handleEditTest(test.id)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn btn-primary"
                          onClick={() => navigate(`/tests/${test.id}/take`)}
                        >
                          👁️ Preview
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDeleteTest(test.id, test.title)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherTests;
