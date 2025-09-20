const express = require('express');
const router = express.Router();
const employeeYController = require('../controllers/employeeYController');

router.get('/', employeeYController.getAll);
router.get('/:id', employeeYController.getById);
router.post('/', employeeYController.create);
router.put('/:id', employeeYController.update);
router.delete('/:id', employeeYController.delete);

module.exports = router;
