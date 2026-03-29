const pool = require('../config/db');
const { verifyToken } = require('../utils/jwt');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const [, token] = authHeader.split(' ');

    if (!token) {
      return res.status(401).json({ message: 'Authentication token is required.' });
    }

    const decoded = verifyToken(token);
    const [rows] = await pool.query(
      'SELECT id, name, email, role, college_id, is_active FROM users WHERE id = ? LIMIT 1',
      [decoded.userId]
    );

    if (!rows.length || !rows[0].is_active) {
      return res.status(401).json({ message: 'User is inactive or missing.' });
    }

    req.user = rows[0];
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'You are not allowed to access this resource.' });
  }

  return next();
};

module.exports = {
  authenticate,
  authorize
};

