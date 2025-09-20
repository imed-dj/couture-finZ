const express = require('express');
const router = express.Router();
const employeePaymentController = require('../controllers/employeePaymentController');

router.get('/', employeePaymentController.getAllEmployeePayments);
router.post('/', employeePaymentController.createEmployeePayment);
router.put('/:id', employeePaymentController.updateEmployeePayment);
router.delete('/:id', employeePaymentController.deleteEmployeePayment);

module.exports = router;
