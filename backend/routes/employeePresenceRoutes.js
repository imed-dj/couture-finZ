const express = require('express');
const router = express.Router();
const controller = require('../controllers/employeePresenceController');

// Route pour ajouter une présence
router.post('/', controller.addPresence);

// Route pour obtenir les présences par date
router.get('/', controller.getPresencesByDate);
router.get('/all', controller.getAllPresences);

// Route pour obtenir la liste des présences d'un employé
router.get('/:id', controller.getByEmployee);

// Route pour obtenir le résumé des présences d'un employé
router.get('/summary/:id', controller.getSummary);

module.exports = router;
