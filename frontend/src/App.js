import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import TeacherTests from './pages/teacher/TeacherTests';
import TestEditor from './pages/teacher/TestEditor';
import TestTaking from './pages/TestTaking';
import TestResults from './pages/TestResults';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:id" element={<CourseDetail />} />

            <Route path="/dashboard" element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } />

            <Route path="/admin/*" element={
              <PrivateRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </PrivateRoute>
            } />

            <Route path="/teacher/*" element={
              <PrivateRoute allowedRoles={['teacher']}>
                <TeacherDashboard />
              </PrivateRoute>
            } />

            <Route path="/teacher/tests" element={
              <PrivateRoute allowedRoles={['teacher']}>
                <TeacherTests />
              </PrivateRoute>
            } />

            <Route path="/teacher/tests/create" element={
              <PrivateRoute allowedRoles={['teacher']}>
                <TestEditor />
              </PrivateRoute>
            } />

            <Route path="/teacher/tests/edit/:testId" element={
              <PrivateRoute allowedRoles={['teacher']}>
                <TestEditor />
              </PrivateRoute>
            } />

            <Route path="/tests/:testId/take" element={
              <PrivateRoute>
                <TestTaking />
              </PrivateRoute>
            } />

            <Route path="/tests/:testId/results" element={
              <PrivateRoute>
                <TestResults />
              </PrivateRoute>
            } />

            <Route path="/student/*" element={
              <PrivateRoute allowedRoles={['student']}>
                <StudentDashboard />
              </PrivateRoute>
            } />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
