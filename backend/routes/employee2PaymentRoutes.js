const express = require('express');
const router = express.Router();
const employee2PaymentController = require('../controllers/employee2PaymentController');

// GET all with optional filters
router.get('/', employee2PaymentController.getAllPayments);

// GET single payment by ID
router.get('/:id', employee2PaymentController.getPaymentById);

// POST create a new payment
router.post('/', employee2PaymentController.createPayment);

// PUT update a payment
router.put('/:id', employee2PaymentController.updatePayment);

// DELETE a payment
router.delete('/:id', employee2PaymentController.deletePayment);

module.exports = router;