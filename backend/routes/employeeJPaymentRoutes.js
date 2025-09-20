const express = require('express');
const router = express.Router();
const controller = require('../controllers/employeeJPaymentController');

router.post('/', controller.create);
router.get('/', controller.getAll);
router.get('/:employee_id', controller.getByEmployeeId);
router.put('/:id', controller.update); // ← ADD THIS LINE
router.post('/pay/:employee_id', controller.payEmployee);
router.post('/:employee_id/prime', controller.addPrime);
module.exports = router;
