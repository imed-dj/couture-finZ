const employeePaymentModel = require('../models/employeeJPaymentModel');

exports.create = async (req, res) => {
    try {
        const data = req.body;
        const result = await employeePaymentModel.create(data);
        res.status(201).json({ success: true, id: result.insertId });
    } catch (error) {
        console.error('Error creating payment:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getAll = async (req, res) => {
    try {
        const payments = await employeePaymentModel.getAll();
        res.json(payments);
    } catch (error) {
        console.error('Error fetching payments:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getByEmployeeId = async (req, res) => {
    try {
        const { employee_id } = req.params;
        const payments = await employeePaymentModel.getByEmployeeId(employee_id);
        res.json(payments);
    } catch (error) {
        console.error('Error fetching payments by employee ID:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};


exports.payEmployee = async (req, res) => {
    const { employee_id } = req.params;
    const { amount } = req.body;

    const result = await employeePaymentModel.updatePayment(employee_id, amount);

    if (result === null) {
        return res.status(404).json({ message: "Employé introuvable" });
    }

    if (result.error) {
        return res.status(400).json({ message: result.error });
    }

    res.json({ message: "Paiement effectué avec succès", data: result });
};


exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const paymentData = req.body;

        // Validate ID
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid payment ID'
            });
        }

        // Validate that at least one field is provided
        const allowedFields = ['amount_due', 'amount_paid', 'date', 'note'];
        const hasValidField = allowedFields.some(field => paymentData[field] !== undefined);

        if (!hasValidField) {
            return res.status(400).json({
                success: false,
                message: 'At least one field to update must be provided'
            });
        }

        // Validate amount_due and amount_paid if provided
        if (paymentData.amount_due !== undefined && (isNaN(paymentData.amount_due) || paymentData.amount_due < 0)) {
            return res.status(400).json({
                success: false,
                message: 'amount_due must be a valid positive number'
            });
        }

        if (paymentData.amount_paid !== undefined && (isNaN(paymentData.amount_paid) || paymentData.amount_paid < 0)) {
            return res.status(400).json({
                success: false,
                message: 'amount_paid must be a valid positive number'
            });
        }

        // Validate date format if provided
        if (paymentData.date !== undefined) {
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (!dateRegex.test(paymentData.date)) {
                return res.status(400).json({
                    success: false,
                    message: 'date must be in YYYY-MM-DD format'
                });
            }
        }

        const result = await employeePaymentModel.update(id, paymentData);

        res.status(200).json({
            success: true,
            message: 'Payment record updated successfully',
            data: {
                id: parseInt(id),
                affectedRows: result.affectedRows
            }
        });

    } catch (error) {
        console.error('Error updating employee payment:', error);

        if (error.message === 'Payment record not found') {
            return res.status(404).json({
                success: false,
                message: 'Payment record not found'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Error updating payment record',
            error: error.message
        });
    }
};

exports.addPrime = async (req, res) => {
    try {
        const { employee_id } = req.params;
        const { prime_amount } = req.body;

        if (!prime_amount || isNaN(prime_amount)) {
            return res.status(400).json({ success: false, message: "Prime invalide" });
        }

        const result = await employeePaymentModel.addPrime(employee_id, parseFloat(prime_amount));

        if (!result) {
            return res.status(404).json({ success: false, message: "Employé introuvable" });
        }

        res.json({
            success: true,
            message: `Prime de ${prime_amount} DA ajoutée avec succès`,
            new_amount_due: result.new_amount_due
        });
    } catch (error) {
        console.error('Erreur ajout prime:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};
