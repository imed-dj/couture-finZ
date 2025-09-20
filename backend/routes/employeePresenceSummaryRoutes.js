const express = require('express');
const router = express.Router();
const controller = require('../controllers/employeePresenceSummaryController');

router.get('/', controller.getAll); // Tous les résumés
router.get('/:id', controller.getById); // Résumé pour un employé

module.exports = router;
