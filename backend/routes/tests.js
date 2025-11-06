const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// Create test (teacher only)
router.post('/', authenticateToken, authorizeRoles('teacher', 'admin'), async (req, res) => {
  const { course_id, lesson_id, title, description, passing_score, questions } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify course ownership
    const course = await client.query('SELECT * FROM courses WHERE id = $1', [course_id]);
    if (course.rows.length === 0) {
      throw new Error('Course not found');
    }

    if (req.user.role !== 'admin' && course.rows[0].teacher_id !== req.user.id) {
      throw new Error('Not authorized');
    }

    // Create test
    const testResult = await client.query(
      `INSERT INTO tests (course_id, lesson_id, title, description, passing_score)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [course_id, lesson_id, title, description, passing_score || 70]
    );

    const test = testResult.rows[0];

    // Create questions and answers
    if (questions && questions.length > 0) {
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const questionResult = await client.query(
          `INSERT INTO questions (test_id, question_text, question_type, points, order_number)
           VALUES ($1, $2, $3, $4, $5) RETURNING *`,
          [test.id, q.question_text, q.question_type, q.points || 1, i + 1]
        );

        const question = questionResult.rows[0];

        if (q.answers && q.answers.length > 0) {
          for (const answer of q.answers) {
            await client.query(
              'INSERT INTO answers (question_id, answer_text, is_correct) VALUES ($1, $2, $3)',
              [question.id, answer.answer_text, answer.is_correct || false]
            );
          }
        }
      }
    }

    await client.query('COMMIT');
    res.status(201).json(test);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create test error:', error);
    res.status(500).json({ error: error.message || 'Server error' });
  } finally {
    client.release();
  }
});

// Get test with questions
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const testResult = await pool.query('SELECT * FROM tests WHERE id = $1', [req.params.id]);
    if (testResult.rows.length === 0) {
      return res.status(404).json({ error: 'Test not found' });
    }

    const test = testResult.rows[0];

    const questionsResult = await pool.query(
      'SELECT * FROM questions WHERE test_id = $1 ORDER BY order_number',
      [req.params.id]
    );

    const questions = await Promise.all(
      questionsResult.rows.map(async (q) => {
        const answersResult = await pool.query(
          'SELECT id, answer_text, is_correct FROM answers WHERE question_id = $1',
          [q.id]
        );

        // For students, hide correct answers
        const answers = req.user.role === 'student'
          ? answersResult.rows.map(a => ({ id: a.id, answer_text: a.answer_text }))
          : answersResult.rows;

        return { ...q, answers };
      })
    );

    res.json({ ...test, questions });
  } catch (error) {
    console.error('Get test error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Submit test (student)
router.post('/:id/submit', authenticateToken, authorizeRoles('student'), async (req, res) => {
  const { answers } = req.body; // { question_id: answer_id or answer_text }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Get test with questions
    const questionsResult = await client.query(
      'SELECT * FROM questions WHERE test_id = $1',
      [req.params.id]
    );

    let totalScore = 0;
    let maxScore = 0;

    // Create test result
    const resultRecord = await client.query(
      'INSERT INTO test_results (student_id, test_id, score, max_score) VALUES ($1, $2, 0, 0) RETURNING *',
      [req.user.id, req.params.id]
    );

    const resultId = resultRecord.rows[0].id;

    for (const question of questionsResult.rows) {
      maxScore += question.points;
      const studentAnswer = answers[question.id];

      if (question.question_type === 'multiple_choice') {
        // Check if answer is correct
        const correctAnswer = await client.query(
          'SELECT * FROM answers WHERE question_id = $1 AND id = $2 AND is_correct = true',
          [question.id, studentAnswer]
        );

        const isCorrect = correctAnswer.rows.length > 0;
        if (isCorrect) totalScore += question.points;

        await client.query(
          'INSERT INTO student_answers (result_id, question_id, answer_id, is_correct) VALUES ($1, $2, $3, $4)',
          [resultId, question.id, studentAnswer, isCorrect]
        );
      } else {
        // For short answer, teacher needs to grade manually
        await client.query(
          'INSERT INTO student_answers (result_id, question_id, answer_text, is_correct) VALUES ($1, $2, $3, false)',
          [resultId, question.id, studentAnswer]
        );
      }
    }

    // Get test passing score
    const testInfo = await client.query('SELECT passing_score FROM tests WHERE id = $1', [req.params.id]);
    const passingScore = testInfo.rows[0].passing_score;
    const percentage = (totalScore / maxScore) * 100;
    const passed = percentage >= passingScore;

    // Update result
    await client.query(
      'UPDATE test_results SET score = $1, max_score = $2, passed = $3 WHERE id = $4',
      [totalScore, maxScore, passed, resultId]
    );

    await client.query('COMMIT');

    res.json({
      score: totalScore,
      max_score: maxScore,
      percentage: percentage.toFixed(2),
      passed
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Submit test error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

// Get student's test results
router.get('/:id/results', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT tr.*, t.title as test_title
      FROM test_results tr
      JOIN tests t ON tr.test_id = t.id
      WHERE tr.test_id = $1 AND tr.student_id = $2
      ORDER BY tr.submitted_at DESC
    `, [req.params.id, req.user.id]);

    res.json(result.rows);
  } catch (error) {
    console.error('Get test results error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update test (teacher only)
router.put('/:id', authenticateToken, authorizeRoles('teacher', 'admin'), async (req, res) => {
  const { title, description, passing_score, questions } = req.body;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify test exists and check ownership
    const testResult = await client.query(`
      SELECT t.*, c.teacher_id
      FROM tests t
      JOIN courses c ON t.course_id = c.id
      WHERE t.id = $1
    `, [req.params.id]);

    if (testResult.rows.length === 0) {
      throw new Error('Test not found');
    }

    const test = testResult.rows[0];
    if (req.user.role !== 'admin' && test.teacher_id !== req.user.id) {
      throw new Error('Not authorized');
    }

    // Update test
    await client.query(
      `UPDATE tests
       SET title = $1, description = $2, passing_score = $3
       WHERE id = $4`,
      [title, description, passing_score, req.params.id]
    );

    // If questions are provided, delete old ones and create new
    if (questions && questions.length > 0) {
      // Delete old questions (cascade will delete answers)
      await client.query('DELETE FROM questions WHERE test_id = $1', [req.params.id]);

      // Create new questions and answers
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const questionResult = await client.query(
          `INSERT INTO questions (test_id, question_text, question_type, points, order_number)
           VALUES ($1, $2, $3, $4, $5) RETURNING *`,
          [req.params.id, q.question_text, q.question_type, q.points || 1, i + 1]
        );

        const question = questionResult.rows[0];

        if (q.answers && q.answers.length > 0) {
          for (const answer of q.answers) {
            await client.query(
              'INSERT INTO answers (question_id, answer_text, is_correct) VALUES ($1, $2, $3)',
              [question.id, answer.answer_text, answer.is_correct || false]
            );
          }
        }
      }
    }

    await client.query('COMMIT');

    const updatedTest = await client.query('SELECT * FROM tests WHERE id = $1', [req.params.id]);
    res.json(updatedTest.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Update test error:', error);
    res.status(500).json({ error: error.message || 'Server error' });
  } finally {
    client.release();
  }
});

// Delete test (teacher only)
router.delete('/:id', authenticateToken, authorizeRoles('teacher', 'admin'), async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verify test exists and check ownership
    const testResult = await client.query(`
      SELECT t.*, c.teacher_id
      FROM tests t
      JOIN courses c ON t.course_id = c.id
      WHERE t.id = $1
    `, [req.params.id]);

    if (testResult.rows.length === 0) {
      return res.status(404).json({ error: 'Test not found' });
    }

    const test = testResult.rows[0];
    if (req.user.role !== 'admin' && test.teacher_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Delete test (cascade will delete questions, answers, results)
    await client.query('DELETE FROM tests WHERE id = $1', [req.params.id]);

    await client.query('COMMIT');
    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Delete test error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    client.release();
  }
});

module.exports = router;
