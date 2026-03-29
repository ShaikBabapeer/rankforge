const express = require('express');
const controller = require('../controllers/testController');
const { authenticate, authorize } = require('../middlewares/authMiddleware');
const roles = require('../config/roles');

const router = express.Router();

router.get('/feed', authenticate, authorize(roles.STUDENT), controller.listStudentTestFeed);
router.get('/chapter', authenticate, controller.listChapterTests);
router.get('/advanced', authenticate, controller.listAdvancedTests);
router.post('/chapter', authenticate, authorize(roles.SUPER_ADMIN), controller.createChapterTest);
router.post('/generate/:type', authenticate, authorize(roles.SUPER_ADMIN), controller.generateAdvancedTest);
router.get('/:testId/start', authenticate, authorize(roles.STUDENT), controller.startTest);
router.patch('/attempts/:attemptId/progress', authenticate, authorize(roles.STUDENT), controller.saveAttemptProgress);
router.patch('/attempts/:attemptId/review', authenticate, authorize(roles.STUDENT), controller.updateAttemptReviewState);
router.post('/attempts/:attemptId/security-event', authenticate, authorize(roles.STUDENT), controller.recordSecurityEvent);
router.post('/attempts/:attemptId/timeout', authenticate, authorize(roles.STUDENT), controller.handleAttemptTimeout);
router.post('/attempts/:attemptId/submit', authenticate, authorize(roles.STUDENT), controller.submitAttempt);
router.get('/results/:resultId', authenticate, authorize(roles.STUDENT), controller.getResultDetail);

module.exports = router;
