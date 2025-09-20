const express = require('express');
const router = express.Router();
const employeeYPaymentController = require('../controllers/employeeHPaymentController');

// Créer un nouveau paiement
router.post('/', employeeYPaymentController.createPayment);

// Mettre à jour le paiement d’un employé permanent
router.put('/:employee_id', employeeYPaymentController.updatePayment);

router.get('/', employeeYPaymentController.getAllPayments); // Get all
router.get('/:employee_id', employeeYPaymentController.getPaymentsByEmployeeId);
router.post('/:employee_id/prime', employeeYPaymentController.addPrime);
module.exports = router;
