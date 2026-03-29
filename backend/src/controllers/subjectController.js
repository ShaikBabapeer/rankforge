const pool = require('../config/db');

const listSubjects = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.id, s.name, s.stream, c.id AS chapter_id, c.name AS chapter_name
       FROM subjects s
       LEFT JOIN chapters c ON c.subject_id = s.id
       ORDER BY s.name ASC, c.name ASC`
    );

    const grouped = rows.reduce((acc, row) => {
      if (!acc[row.id]) {
        acc[row.id] = {
          id: row.id,
          name: row.name,
          stream: row.stream,
          chapters: []
        };
      }

      if (row.chapter_id) {
        acc[row.id].chapters.push({
          id: row.chapter_id,
          name: row.chapter_name
        });
      }

      return acc;
    }, {});

    return res.json({ subjects: Object.values(grouped) });
  } catch (error) {
    return next(error);
  }
};

const createSubject = async (req, res, next) => {
  try {
    const { name, stream } = req.body;
    if (!name || !stream) {
      return res.status(400).json({ message: 'Subject name and stream are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO subjects (name, stream, created_by) VALUES (?, ?, ?)',
      [name, stream, req.user.id]
    );

    return res.status(201).json({ message: 'Subject created successfully.', subjectId: result.insertId });
  } catch (error) {
    return next(error);
  }
};

const createChapter = async (req, res, next) => {
  try {
    const { subjectId, name, sequenceOrder } = req.body;
    if (!subjectId || !name) {
      return res.status(400).json({ message: 'Subject and chapter name are required.' });
    }

    const [result] = await pool.query(
      'INSERT INTO chapters (subject_id, name, sequence_order, created_by) VALUES (?, ?, ?, ?)',
      [subjectId, name, sequenceOrder || 1, req.user.id]
    );

    return res.status(201).json({ message: 'Chapter created successfully.', chapterId: result.insertId });
  } catch (error) {
    return next(error);
  }
};

const updateChapter = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, sequenceOrder } = req.body;

    await pool.query(
      'UPDATE chapters SET name = COALESCE(?, name), sequence_order = COALESCE(?, sequence_order) WHERE id = ?',
      [name || null, sequenceOrder || null, id]
    );

    return res.json({ message: 'Chapter updated successfully.' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  listSubjects,
  createSubject,
  createChapter,
  updateChapter
};

