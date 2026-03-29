const express = require('express');
const controller = require('../controllers/collegeController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const roles = require('../config/roles');

const router = express.Router();

router.get('/', authenticate, authorize(roles.SUPER_ADMIN), controller.listColleges);
router.post('/', authenticate, authorize(roles.SUPER_ADMIN), controller.createCollege);
router.post('/students', authenticate, authorize(roles.COLLEGE_ADMIN), controller.addStudent);
router.get('/students', authenticate, authorize(roles.COLLEGE_ADMIN, roles.SUPER_ADMIN), controller.listStudents);

module.exports = router;

