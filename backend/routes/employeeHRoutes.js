const express = require('express');
const router = express.Router();
const employeeHController = require('../controllers/employeeHController');

router.get('/', employeeHController.getAll);
router.get('/:id', employeeHController.getById);
router.post('/', employeeHController.create);
router.put('/:id', employeeHController.update);
router.delete('/:id', employeeHController.delete);

module.exports = router;
