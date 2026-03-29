const express = require('express');
const controller = require('../controllers/subjectController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const roles = require('../config/roles');

const router = express.Router();

router.get('/', authenticate, controller.listSubjects);
router.post('/', authenticate, authorize(roles.SUPER_ADMIN), controller.createSubject);
router.post('/chapters', authenticate, authorize(roles.SUPER_ADMIN), controller.createChapter);
router.put('/chapters/:id', authenticate, authorize(roles.SUPER_ADMIN), controller.updateChapter);

module.exports = router;

