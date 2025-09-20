const employeeYPaymentModel = require('../models/employeeYPaymentModel');
const db = require("../db");

exports.createPayment = async (req, res) => {
    try {
        const {
            employee_id,
            prix_par_piece,
            quantite_utilisee
        } = req.body;

        const result = await employeeYPaymentModel.create({
            employee_id,
            prix_par_piece: parseFloat(prix_par_piece),
            quantite_utilisee: parseInt(quantite_utilisee)
        });

        res.json({ success: true, payment_id: result.insertId });
    } catch (error) {
        console.error('Error creating employee_y_payment:', error);
        res.status(500).json({ error: 'Erreur interne' });
    }
};

exports.updatePayment = async (req, res) => {
    const { employee_id } = req.params;
    const { amount } = req.body;

    try {
        const result = await employeeYPaymentModel.updatePayment(employee_id, amount);

        if (result?.error) {
            return res.status(400).json({ error: result.error });
        }

        if (!result) {
            return res.status(404).json({ error: 'Paiement non trouvé' });
        }

        res.status(200).json({ message: 'Paiement mis à jour', result });
    } catch (error) {
        console.error('Erreur mise à jour paiement:', error);
        res.status(500).json({ error: 'Erreur lors de la mise à jour du paiement' });
    }
};
exports.getAllPayments = async (req, res) => {
    try {
        const payments = await employeeYPaymentModel.getAll();
        res.status(200).json(payments);
    } catch (err) {
        console.error('Error fetching payments:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.getPaymentsByEmployeeId = async (req, res) => {
    try {
        const { employee_id } = req.params;
        const payments = await employeeYPaymentModel.getByEmployeeId(employee_id);
        res.status(200).json(payments);
    } catch (err) {
        console.error('Error fetching payments:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
};

exports.addPrime = async (req, res) => {
    const { employee_id } = req.params;
    const { prime_amount, new_amount_due } = req.body;

    try {
        // Mettre à jour directement le montant dû
        await db.execute(
            'UPDATE employee_y_payments SET amount_due = ? WHERE employee_id = ?',
            [new_amount_due, employee_id]
        );

        res.status(200).json({
            message: `Prime de ${prime_amount} DA ajoutée avec succès`,
            new_amount_due
        });
    } catch (error) {
        console.error('Erreur ajout prime:', error);
        res.status(500).json({ error: 'Erreur lors de l\'ajout de la prime' });
    }
};