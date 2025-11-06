const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Create lesson (teacher only)
router.post('/', authenticateToken, authorizeRoles('teacher', 'admin'), async (req, res) => {
  const { course_id, title, content, video_url, order_number } = req.body;

  try {
    // Verify course ownership
    const course = await pool.query('SELECT * FROM courses WHERE id = $1', [course_id]);
    if (course.rows.length === 0) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (req.user.role !== 'admin' && course.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const result = await pool.query(
      `INSERT INTO lessons (course_id, title, content, video_url, order_number)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [course_id, title, content, video_url, order_number]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Create lesson error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update lesson
router.put('/:id', authenticateToken, authorizeRoles('teacher', 'admin'), async (req, res) => {
  const { title, content, video_url, order_number } = req.body;

  try {
    const lesson = await pool.query(`
      SELECT l.*, c.teacher_id FROM lessons l
      JOIN courses c ON l.course_id = c.id
      WHERE l.id = $1
    `, [req.params.id]);

    if (lesson.rows.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (req.user.role !== 'admin' && lesson.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const result = await pool.query(
      `UPDATE lessons SET title = $1, content = $2, video_url = $3,
       order_number = $4, updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 RETURNING *`,
      [title, content, video_url, order_number, req.params.id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Update lesson error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete lesson
router.delete('/:id', authenticateToken, authorizeRoles('teacher', 'admin'), async (req, res) => {
  try {
    const lesson = await pool.query(`
      SELECT l.*, c.teacher_id FROM lessons l
      JOIN courses c ON l.course_id = c.id
      WHERE l.id = $1
    `, [req.params.id]);

    if (lesson.rows.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }

    if (req.user.role !== 'admin' && lesson.rows[0].teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await pool.query('DELETE FROM lessons WHERE id = $1', [req.params.id]);
    res.json({ message: 'Lesson deleted successfully' });
  } catch (error) {
    console.error('Delete lesson error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get lesson by ID
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM lessons WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Lesson not found' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
