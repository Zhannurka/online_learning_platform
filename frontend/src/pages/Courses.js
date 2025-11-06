import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import './Courses.css';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses');
      setCourses(response.data);
    } catch (err) {
      setError('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading courses...</div>;
  if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;

  return (
    <div className="courses-page">
      <div className="courses-header">
        <h1>Available Courses</h1>
        <p>Choose from our collection of courses</p>
      </div>

      <div className="container">
        {courses.length === 0 ? (
          <div className="empty-state">
            <h2>No courses available yet</h2>
            <p>Check back later for new courses!</p>
          </div>
        ) : (
          <div className="courses-grid">
            {courses.map((course) => (
              <Link to={`/courses/${course.id}`} key={course.id} className="course-card">
                <div className="course-image">
                  {course.thumbnail_url ? (
                    <img src={course.thumbnail_url} alt={course.title} />
                  ) : (
                    <div className="course-placeholder">📚</div>
                  )}
                </div>
                <div className="course-content">
                  <h3>{course.title}</h3>
                  <p className="course-description">{course.description}</p>
                  <div className="course-meta">
                    <span className="course-teacher">👨‍🏫 {course.teacher_name}</span>
                    <span className="course-students">👥 {course.student_count || 0} students</span>
                  </div>
                  {course.category && (
                    <span className="course-category">{course.category}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Courses;
