import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import CreateCourseModal from './CreateCourseModal';
import './TeacherDashboard.css';

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, coursesRes] = await Promise.all([
        api.get('/users/stats'),
        api.get('/courses/teacher/my-courses')
      ]);
      setStats(statsRes.data);
      setCourses(coursesRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCourse = async (courseData) => {
    try {
      const response = await api.post('/courses', courseData);
      setCourses([response.data, ...courses]);
      setShowCreateModal(false);
      alert('Course created successfully!');
      fetchData();
    } catch (err) {
      alert('Failed to create course');
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) return;

    try {
      await api.delete(`/courses/${courseId}`);
      setCourses(courses.filter(c => c.id !== courseId));
      alert('Course deleted successfully');
    } catch (err) {
      alert('Failed to delete course');
    }
  };

  if (loading) return <div className="loading">Loading teacher dashboard...</div>;

  return (
    <div className="teacher-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <h1>Teacher Dashboard</h1>
          <div className="dashboard-actions">
            <button onClick={() => navigate('/teacher/tests')} className="btn btn-secondary">
              📝 Manage Tests
            </button>
            <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
              ➕ Create New Course
            </button>
          </div>
        </div>

        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📚</div>
              <div className="stat-info">
                <h3>My Courses</h3>
                <p className="stat-number">{stats.total_courses || 0}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">👥</div>
              <div className="stat-info">
                <h3>Total Students</h3>
                <p className="stat-number">{stats.total_students || 0}</p>
              </div>
            </div>
          </div>
        )}

        <div className="card">
          <h2>My Courses</h2>
          {courses.length === 0 ? (
            <div className="empty-state-box">
              <p>You haven't created any courses yet.</p>
              <button onClick={() => setShowCreateModal(true)} className="btn btn-primary mt-2">
                Create Your First Course
              </button>
            </div>
          ) : (
            <div className="courses-grid-teacher">
              {courses.map(course => (
                <div key={course.id} className="teacher-course-card">
                  <h3>{course.title}</h3>
                  <p className="course-desc">{course.description}</p>
                  <div className="course-stats-row">
                    <span>👥 {course.student_count} students</span>
                    <span>📖 {course.lesson_count} lessons</span>
                  </div>
                  {course.category && (
                    <span className="badge badge-primary">{course.category}</span>
                  )}
                  <div className="course-actions">
                    <button
                      onClick={() => window.location.href = `/courses/${course.id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      View
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course.id)}
                      className="btn btn-danger btn-sm"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <CreateCourseModal
          onClose={() => setShowCreateModal(false)}
          onCreate={handleCreateCourse}
        />
      )}
    </div>
  );
};

export default TeacherDashboard;
