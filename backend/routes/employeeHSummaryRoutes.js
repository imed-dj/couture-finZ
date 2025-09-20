const express = require('express');
const router = express.Router();
const controller = require('../controllers/employeeHSummaryController');

router.get('/', controller.getAllSummaries);
router.get('/:id', controller.getSummaryByEmployeeId);

module.exports = router;
