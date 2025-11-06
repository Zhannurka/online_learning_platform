const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Get all courses (public)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, u.full_name as teacher_name,
        (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as student_count
      FROM courses c
      JOIN users u ON c.teacher_id = u.id
      ORDER BY c.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get course by ID
router.get('/:id', async (req, res) => {
  try {
    const courseResult = await pool.query(`
      SELECT c.*, u.full_name as teacher_name, u.email as teacher_email
      FROM courses c
      JOIN users u ON c.teacher_id = u.id
      WHERE c.id = $1
    `, [req.params.id]);

    if (courseResult.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const lessonsResult = await pool.query(
      'SELECT * FROM lessons WHERE course_id = $1 ORDER BY order_number',
      [req.params.id]
    );

    const testsResult = await pool.query(
      'SELECT * FROM tests WHERE course_id = $1',
      [req.params.id]
    );

    res.json({
      ...courseResult.rows[0],
      lessons: lessonsResult.rows,
      tests: testsResult.rows
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Create course (teacher only)
router.post('/', authenticateToken, authorizeRoles('teacher', 'admin'), async (req, res) => {
  const { title, description, category, thumbnail_url } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO courses (title, description, category, thumbnail_url, teacher_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [title, description, category, thumbnail_url, req.user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update course (teacher/admin only)
router.put('/:id', authenticateToken, authorizeRoles('teacher', 'admin'), async (req, res) => {
  const { title, description, category, thumbnail_url } = req.body;

  try {
    // Check ownership
    const course = await pool.query('SELECT * FROM courses WHERE id = $1', [req.params.id]);
    if (course.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (req.user.role !== 'admin' && course.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to update this course' });
    }

    const result = await pool.query(
      `UPDATE courses SET title = $1, description = $2, category = $3,
       thumbnail_url = $4, updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 RETURNING *`,
      [title, description, category, thumbnail_url, req.params.id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete course (teacher/admin only)
router.delete('/:id', authenticateToken, authorizeRoles('teacher', 'admin'), async (req, res) => {
  try {
    const course = await pool.query('SELECT * FROM courses WHERE id = $1', [req.params.id]);
    if (course.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (req.user.role !== 'admin' && course.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to delete this course' });
    }

    await pool.query('DELETE FROM courses WHERE id = $1', [req.params.id]);
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get teacher's courses
router.get('/teacher/my-courses', authenticateToken, authorizeRoles('teacher'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*,
        (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as student_count,
        (SELECT COUNT(*) FROM lessons WHERE course_id = c.id) as lesson_count
      FROM courses c
      WHERE c.teacher_id = $1
      ORDER BY c.created_at DESC
    `, [req.user.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get teacher courses error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
