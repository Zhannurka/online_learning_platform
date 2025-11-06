const pool = require('../config/database');

const seedSampleData = async () => {
  const client = await pool.connect();

  try {
    console.log('🌱 Seeding sample data...');

    // Get teacher user ID
    const teacherResult = await client.query(
      "SELECT id FROM users WHERE email = 'teacher@learning.com'"
    );

    if (teacherResult.rows.length === 0) {
      console.log('❌ Teacher user not found. Run init-db first.');
      return;
    }

    const teacherId = teacherResult.rows[0].id;

    // Create sample courses
    const course1 = await client.query(
      `INSERT INTO courses (title, description, category, teacher_id, thumbnail_url)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        'Introduction to JavaScript',
        'Learn the fundamentals of JavaScript programming from scratch. This course covers variables, functions, objects, and more.',
        'Programming',
        teacherId,
        'https://images.unsplash.com/photo-1579468118864-1b9ea3c0db4a?w=400'
      ]
    );

    const course2 = await client.query(
      `INSERT INTO courses (title, description, category, teacher_id, thumbnail_url)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        'Web Design Basics',
        'Master the fundamentals of web design including HTML, CSS, and responsive design principles.',
        'Design',
        teacherId,
        'https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=400'
      ]
    );

    const course3 = await client.query(
      `INSERT INTO courses (title, description, category, teacher_id, thumbnail_url)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [
        'Python for Beginners',
        'Start your programming journey with Python. Learn syntax, data structures, and build real projects.',
        'Programming',
        teacherId,
        'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?w=400'
      ]
    );

    console.log('✅ Sample courses created');

    // Add lessons to JavaScript course
    await client.query(
      `INSERT INTO lessons (course_id, title, content, order_number, video_url)
       VALUES
       ($1, 'Introduction to JavaScript', 'Welcome to JavaScript! In this lesson, we will cover what JavaScript is and why it is important.', 1, 'https://www.youtube.com/watch?v=W6NZfCO5SIk'),
       ($1, 'Variables and Data Types', 'Learn about variables, let, const, and different data types in JavaScript.', 2, null),
       ($1, 'Functions in JavaScript', 'Understand how to create and use functions in your JavaScript code.', 3, null),
       ($1, 'Working with Objects', 'Master JavaScript objects and learn how to work with them effectively.', 4, null),
       ($1, 'Arrays and Loops', 'Learn about arrays and different types of loops in JavaScript.', 5, null)`,
      [course1.rows[0].id]
    );

    // Add lessons to Web Design course
    await client.query(
      `INSERT INTO lessons (course_id, title, content, order_number)
       VALUES
       ($1, 'HTML Fundamentals', 'Learn the basics of HTML and how to structure web pages.', 1),
       ($1, 'CSS Styling', 'Master CSS to style your web pages beautifully.', 2),
       ($1, 'Responsive Design', 'Create websites that work on all devices.', 3),
       ($1, 'Flexbox and Grid', 'Learn modern CSS layout techniques.', 4)`,
      [course2.rows[0].id]
    );

    // Add lessons to Python course
    await client.query(
      `INSERT INTO lessons (course_id, title, content, order_number)
       VALUES
       ($1, 'Getting Started with Python', 'Install Python and write your first program.', 1),
       ($1, 'Python Basics', 'Learn about variables, data types, and basic operations.', 2),
       ($1, 'Control Flow', 'Master if statements, loops, and conditional logic.', 3),
       ($1, 'Functions and Modules', 'Create reusable code with functions and modules.', 4),
       ($1, 'Working with Files', 'Learn to read and write files in Python.', 5)`,
      [course3.rows[0].id]
    );

    console.log('✅ Sample lessons created');

    // Create a sample test for JavaScript course
    const test1 = await client.query(
      `INSERT INTO tests (course_id, title, description, passing_score)
       VALUES ($1, $2, $3, $4) RETURNING id`,
      [
        course1.rows[0].id,
        'JavaScript Fundamentals Quiz',
        'Test your knowledge of JavaScript basics',
        70
      ]
    );

    const testId = test1.rows[0].id;

    // Add questions to the test
    const q1 = await client.query(
      `INSERT INTO questions (test_id, question_text, question_type, points, order_number)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [testId, 'What keyword is used to declare a variable that cannot be reassigned?', 'multiple_choice', 1, 1]
    );

    await client.query(
      `INSERT INTO answers (question_id, answer_text, is_correct)
       VALUES
       ($1, 'var', false),
       ($1, 'let', false),
       ($1, 'const', true),
       ($1, 'define', false)`,
      [q1.rows[0].id]
    );

    const q2 = await client.query(
      `INSERT INTO questions (test_id, question_text, question_type, points, order_number)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [testId, 'JavaScript is a compiled language.', 'true_false', 1, 2]
    );

    await client.query(
      `INSERT INTO answers (question_id, answer_text, is_correct)
       VALUES
       ($1, 'True', false),
       ($1, 'False', true)`,
      [q2.rows[0].id]
    );

    const q3 = await client.query(
      `INSERT INTO questions (test_id, question_text, question_type, points, order_number)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [testId, 'Which method is used to add an element to the end of an array?', 'multiple_choice', 1, 3]
    );

    await client.query(
      `INSERT INTO answers (question_id, answer_text, is_correct)
       VALUES
       ($1, 'push()', true),
       ($1, 'pop()', false),
       ($1, 'shift()', false),
       ($1, 'unshift()', false)`,
      [q3.rows[0].id]
    );

    console.log('✅ Sample test created');

    console.log('🎉 Sample data seeded successfully!');
    console.log('\nSample courses created:');
    console.log('1. Introduction to JavaScript (with 5 lessons and 1 test)');
    console.log('2. Web Design Basics (with 4 lessons)');
    console.log('3. Python for Beginners (with 5 lessons)');

  } catch (error) {
    console.error('❌ Error seeding sample data:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
};

seedSampleData().catch(console.error);
