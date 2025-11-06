const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all users (admin only)
router.get('/', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, full_name, role, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(result.rows);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, full_name, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get user statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    let stats = {};

    if (req.user.role === 'teacher') {
      const coursesResult = await pool.query(
        'SELECT COUNT(*) as count FROM courses WHERE teacher_id = $1',
        [req.user.id]
      );

      const studentsResult = await pool.query(
        `SELECT COUNT(DISTINCT e.student_id) as count
         FROM enrollments e
         JOIN courses c ON e.course_id = c.id
         WHERE c.teacher_id = $1`,
        [req.user.id]
      );

      stats = {
        total_courses: parseInt(coursesResult.rows[0].count),
        total_students: parseInt(studentsResult.rows[0].count)
      };
    } else if (req.user.role === 'student') {
      const enrolledResult = await pool.query(
        'SELECT COUNT(*) as count FROM enrollments WHERE student_id = $1',
        [req.user.id]
      );

      const completedResult = await pool.query(
        'SELECT COUNT(*) as count FROM enrollments WHERE student_id = $1 AND completed = true',
        [req.user.id]
      );

      const testsResult = await pool.query(
        'SELECT COUNT(*) as count FROM test_results WHERE student_id = $1',
        [req.user.id]
      );

      stats = {
        enrolled_courses: parseInt(enrolledResult.rows[0].count),
        completed_courses: parseInt(completedResult.rows[0].count),
        tests_taken: parseInt(testsResult.rows[0].count)
      };
    } else if (req.user.role === 'admin') {
      const usersResult = await pool.query('SELECT COUNT(*) as count FROM users');
      const coursesResult = await pool.query('SELECT COUNT(*) as count FROM courses');
      const studentsResult = await pool.query(
        'SELECT COUNT(*) as count FROM users WHERE role = $1',
        ['student']
      );

      stats = {
        total_users: parseInt(usersResult.rows[0].count),
        total_courses: parseInt(coursesResult.rows[0].count),
        total_students: parseInt(studentsResult.rows[0].count)
      };
    }

    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete user (admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
