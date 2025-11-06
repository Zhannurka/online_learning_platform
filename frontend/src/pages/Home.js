import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home-container">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to Online Learning Platform</h1>
          <p className="hero-subtitle">
            Discover thousands of courses, learn from expert teachers, and advance your skills
          </p>
          <div className="hero-buttons">
            <Link to="/register" className="btn btn-hero-primary">Get Started</Link>
            <Link to="/courses" className="btn btn-hero-secondary">Browse Courses</Link>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <h2 className="section-title">Why Choose Us?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📚</div>
              <h3>Quality Content</h3>
              <p>Learn from expertly crafted courses designed by professional teachers</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Interactive Learning</h3>
              <p>Engage with lessons, take quizzes, and track your progress</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👨‍🏫</div>
              <h3>Expert Teachers</h3>
              <p>Learn from experienced educators passionate about teaching</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Progress Tracking</h3>
              <p>Monitor your learning journey with detailed analytics</p>
            </div>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Start Learning?</h2>
          <p>Join thousands of students already learning on our platform</p>
          <Link to="/register" className="btn btn-cta">Create Your Account</Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
