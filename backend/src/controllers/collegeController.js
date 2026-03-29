const pool = require('../config/db');
const roles = require('../config/roles');
const { hashPassword } = require('../utils/hash');

const createCollege = async (req, res, next) => {
  try {
    const { name, code, location, adminName, adminEmail, adminPassword } = req.body;

    if (!name || !code || !adminName || !adminEmail || !adminPassword) {
      return res.status(400).json({ message: 'College and admin details are required.' });
    }

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const [collegeResult] = await connection.query(
        'INSERT INTO colleges (name, code, location, created_by) VALUES (?, ?, ?, ?)',
        [name, code, location || null, req.user.id]
      );

      const adminPasswordHash = await hashPassword(adminPassword);
      await connection.query(
        'INSERT INTO users (name, email, password_hash, role, college_id) VALUES (?, ?, ?, ?, ?)',
        [adminName, adminEmail, adminPasswordHash, roles.COLLEGE_ADMIN, collegeResult.insertId]
      );

      await connection.commit();
      return res.status(201).json({
        message: 'College and college admin created successfully.',
        collegeId: collegeResult.insertId
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    return next(error);
  }
};

const listColleges = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.name, c.code, c.location, c.is_active, COUNT(u.id) AS student_count
       FROM colleges c
       LEFT JOIN users u ON u.college_id = c.id AND u.role = 'student'
       GROUP BY c.id
       ORDER BY c.created_at DESC`
    );

    return res.json({ colleges: rows });
  } catch (error) {
    return next(error);
  }
};

const addStudent = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const passwordHash = await hashPassword(password);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role, college_id, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, passwordHash, roles.STUDENT, req.user.college_id, req.user.id]
    );

    return res.status(201).json({
      message: 'Student added successfully.',
      studentId: result.insertId
    });
  } catch (error) {
    return next(error);
  }
};

const listStudents = async (req, res, next) => {
  try {
    const collegeId = req.user.role === roles.SUPER_ADMIN ? req.query.collegeId : req.user.college_id;
    const [rows] = await pool.query(
      `SELECT id, name, email, is_active, created_at
       FROM users
       WHERE role = 'student' AND college_id = ?
       ORDER BY created_at DESC`,
      [collegeId]
    );

    return res.json({ students: rows });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createCollege,
  listColleges,
  addStudent,
  listStudents
};
