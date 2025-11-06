import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api/axios';
import './CourseDetail.css';

const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [course, setCourse] = useState(null);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    fetchCourseDetail();
    if (user?.role === 'student') {
      checkEnrollment();
    }
  }, [id, user]);

  const fetchCourseDetail = async () => {
    try {
      const response = await api.get(`/courses/${id}`);
      setCourse(response.data);
    } catch (err) {
      console.error('Error fetching course:', err);
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const response = await api.get(`/enrollments/check/${id}`);
      setEnrolled(response.data.enrolled);
    } catch (err) {
      console.error('Error checking enrollment:', err);
    }
  };

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      await api.post('/enrollments', { course_id: id });
      setEnrolled(true);
      alert('Successfully enrolled in course!');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to enroll');
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div className="loading">Loading course details...</div>;
  if (!course) return <div className="container"><div className="alert alert-error">Course not found</div></div>;

  return (
    <div className="course-detail-page">
      <div className="course-detail-header">
        <div className="container">
          <h1>{course.title}</h1>
          <p className="course-teacher">👨‍🏫 Taught by {course.teacher_name}</p>
          {course.category && <span className="badge badge-primary">{course.category}</span>}
        </div>
      </div>

      <div className="container">
        <div className="course-detail-content">
          <div className="course-main">
            <div className="card">
              <h2>About This Course</h2>
              <p>{course.description || 'No description available.'}</p>

              {user?.role === 'student' && (
                <div className="enrollment-section">
                  {enrolled ? (
                    <div className="alert alert-success">You are enrolled in this course!</div>
                  ) : (
                    <button onClick={handleEnroll} className="btn btn-primary" disabled={enrolling}>
                      {enrolling ? 'Enrolling...' : 'Enroll Now'}
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="card">
              <h2>Course Content</h2>
              {course.lessons && course.lessons.length > 0 ? (
                <div className="lessons-list">
                  {course.lessons.map((lesson) => (
                    <div key={lesson.id} className="lesson-item">
                      <div className="lesson-number">{lesson.order_number}</div>
                      <div className="lesson-info">
                        <h4>{lesson.title}</h4>
                        {lesson.video_url && <span className="lesson-badge">📹 Video</span>}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No lessons available yet.</p>
              )}
            </div>

            {course.tests && course.tests.length > 0 && (
              <div className="card">
                <h2>Tests & Assessments</h2>
                <div className="tests-list">
                  {course.tests.map((test) => (
                    <div key={test.id} className="test-item">
                      <div className="test-item-header">
                        <h4>{test.title}</h4>
                        <span className="badge badge-warning">
                          Passing Score: {test.passing_score}%
                        </span>
                      </div>
                      <p className="test-description">{test.description}</p>
                      <div className="test-meta">
                        <span className="test-meta-item">
                          📝 {test.questions?.length || 0} Questions
                        </span>
                        {enrolled && user?.role === 'student' && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => navigate(`/tests/${test.id}/take`)}
                          >
                            Take Test
                          </button>
                        )}
                        {user?.role === 'teacher' && (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => navigate(`/tests/${test.id}/take`)}
                          >
                            Preview Test
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="course-sidebar">
            <div className="card">
              <h3>Course Info</h3>
              <div className="course-stats">
                <div className="stat-item">
                  <span className="stat-label">Lessons</span>
                  <span className="stat-value">{course.lessons?.length || 0}</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">Tests</span>
                  <span className="stat-value">{course.tests?.length || 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetail;
