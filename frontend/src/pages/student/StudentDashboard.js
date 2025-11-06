import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const [stats, setStats] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, coursesRes] = await Promise.all([
        api.get('/users/stats'),
        api.get('/enrollments/my-courses')
      ]);
      setStats(statsRes.data);
      setEnrolledCourses(coursesRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading student dashboard...</div>;

  return (
    <div className="student-dashboard">
      <div className="container">
        <h1 className="dashboard-title">My Learning Dashboard</h1>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📚</div>
              <div className="stat-info">
                <h3>Enrolled Courses</h3>
                <p className="stat-number">{stats.enrolled_courses || 0}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <h3>Completed Courses</h3>
                <p className="stat-number">{stats.completed_courses || 0}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">📝</div>
              <div className="stat-info">
                <h3>Tests Taken</h3>
                <p className="stat-number">{stats.tests_taken || 0}</p>
              </div>
            </div>
          </div>
        )}

        <div className="card">
          <div className="flex-between mb-2">
            <h2>My Courses</h2>
            <Link to="/courses" className="btn btn-primary">Browse More Courses</Link>
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="empty-state-box">
              <p>You haven't enrolled in any courses yet.</p>
              <Link to="/courses" className="btn btn-primary mt-2">
                Explore Courses
              </Link>
            </div>
          ) : (
            <div className="enrolled-courses-grid">
              {enrolledCourses.map(course => (
                <div key={course.id} className="enrolled-course-card">
                  <div className="course-header-student">
                    <h3>{course.title}</h3>
                    {course.completed && (
                      <span className="badge badge-success">Completed</span>
                    )}
                  </div>

                  <p className="course-teacher-info">👨‍🏫 {course.teacher_name}</p>

                  <div className="progress-section">
                    <div className="progress-header">
                      <span>Progress</span>
                      <span>{course.progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${course.progress}%` }}
                      />
                    </div>
                  </div>

                  <div className="course-meta-student">
                    <span>📖 {course.total_lessons} lessons</span>
                    <span className="enrolled-date">
                      Enrolled: {new Date(course.enrolled_at).toLocaleDateString()}
                    </span>
                  </div>

                  <Link
                    to={`/courses/${course.id}`}
                    className="btn btn-primary btn-block mt-2"
                  >
                    Continue Learning
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
