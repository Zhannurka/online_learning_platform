const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Enroll in course (student)
router.post('/', authenticateToken, authorizeRoles('student'), async (req, res) => {
  const { course_id } = req.body;

  try {
    // Check if already enrolled
    const existing = await pool.query(
      'SELECT * FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [req.user.id, course_id]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({ error: 'Already enrolled in this course' });
    }

    const result = await pool.query(
      'INSERT INTO enrollments (student_id, course_id) VALUES ($1, $2) RETURNING *',
      [req.user.id, course_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Enrollment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get student's enrolled courses
router.get('/my-courses', authenticateToken, authorizeRoles('student'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, u.full_name as teacher_name, e.progress, e.completed, e.enrolled_at,
        (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as total_lessons
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      JOIN users u ON c.teacher_id = u.id
      WHERE e.student_id = $1
      ORDER BY e.enrolled_at DESC
    `, [req.user.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get enrolled courses error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Check enrollment status
router.get('/check/:course_id', authenticateToken, authorizeRoles('student'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM enrollments WHERE student_id = $1 AND course_id = $2',
      [req.user.id, req.params.course_id]
    );

    res.json({ enrolled: result.rows.length > 0, enrollment: result.rows[0] || null });
  } catch (error) {
    console.error('Check enrollment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update progress
router.put('/:course_id/progress', authenticateToken, authorizeRoles('student'), async (req, res) => {
  const { progress, completed } = req.body;

  try {
    const result = await pool.query(
      `UPDATE enrollments SET progress = $1, completed = $2
       WHERE student_id = $3 AND course_id = $4 RETURNING *`,
      [progress, completed, req.user.id, req.params.course_id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
