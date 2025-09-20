const express = require('express');
const router = express.Router();
const retardController = require('../controllers/retardController');

// ➤ CRUD
router.post('/', retardController.createRetard);
router.get('/', retardController.getAllRetards);
router.get('/:id', retardController.getRetardById);
router.delete('/:id', retardController.deleteRetard);

// ➤ Génération auto
router.post('/check-and-create', retardController.createRetardsForUnpointedEmployees);

module.exports = router;
