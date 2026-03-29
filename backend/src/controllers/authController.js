const pool = require('../config/db');
const roles = require('../config/roles');
const { hashPassword, comparePassword } = require('../utils/hash');
const { signToken } = require('../utils/jwt');

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  collegeId: user.college_id
});

const registerStudent = async (req, res, next) => {
  try {
    const { name, email, password, collegeCode } = req.body;

    if (!name || !email || !password || !collegeCode) {
      return res.status(400).json({ message: 'Name, email, password, and college code are required.' });
    }

    const [collegeRows] = await pool.query(
      'SELECT id, code, is_active FROM colleges WHERE code = ? LIMIT 1',
      [collegeCode]
    );

    if (!collegeRows.length || !collegeRows[0].is_active) {
      return res.status(400).json({ message: 'Invalid or inactive college code.' });
    }

    const [existingUsers] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existingUsers.length) {
      return res.status(409).json({ message: 'Email already exists.' });
    }

    const passwordHash = await hashPassword(password);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role, college_id) VALUES (?, ?, ?, ?, ?)',
      [name, email, passwordHash, roles.STUDENT, collegeRows[0].id]
    );

    const [users] = await pool.query(
      'SELECT id, name, email, role, college_id FROM users WHERE id = ? LIMIT 1',
      [result.insertId]
    );

    const token = signToken({ userId: users[0].id, role: users[0].role });
    return res.status(201).json({
      message: 'Student registered successfully.',
      token,
      user: sanitizeUser(users[0])
    });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [users] = await pool.query(
      'SELECT id, name, email, role, password_hash, college_id, is_active FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    if (!users.length || !users[0].is_active) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const passwordMatch = await comparePassword(password, users[0].password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const token = signToken({ userId: users[0].id, role: users[0].role });
    return res.json({
      message: 'Login successful.',
      token,
      user: sanitizeUser(users[0])
    });
  } catch (error) {
    return next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const [users] = await pool.query('SELECT id, email FROM users WHERE email = ? LIMIT 1', [email]);
    return res.json({
      message: users.length
        ? 'Password reset request accepted. Integrate SMTP or SMS in PHASE 2.'
        : 'If the account exists, password reset instructions will be sent.'
    });
  } catch (error) {
    return next(error);
  }
};

const me = async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
};

module.exports = {
  registerStudent,
  login,
  forgotPassword,
  me
};

