const Employee2PaymentModel = require('../models/employee2PaymentModel');

exports.getAllPayments = async (req, res) => {
    try {
        const filters = {
            employee_name: req.query.employee_name || null,
            start_date: req.query.start_date || null,
            end_date: req.query.end_date || null,
        };

        console.log('Filters received:', filters);

        const payments = await Employee2PaymentModel.getAll(filters);
        res.json({ success: true, payments });
    } catch (err) {
        console.error('Error fetching payments:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;
        const payment = await Employee2PaymentModel.getById(id);

        if (!payment) {
            return res.status(404).json({
                success: false,
                error: 'Paiement non trouvé'
            });
        }

        res.json({ success: true, payment });
    } catch (err) {
        console.error('Error fetching payment:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.createPayment = async (req, res) => {
    try {
        const { employee_id, prix_par_piece, quantite } = req.body;

        console.log('Create payment data:', { employee_id, prix_par_piece, quantite });

        if (!employee_id || !prix_par_piece || !quantite) {
            return res.status(400).json({
                success: false,
                error: 'employee_id, prix_par_piece et quantite sont requis',
            });
        }

        const paymentId = await Employee2PaymentModel.create({
            employee_id,
            prix_par_piece,
            quantite
        });

        res.json({
            success: true,
            message: 'Paiement ajouté avec succès',
            id: paymentId
        });
    } catch (err) {
        console.error('Error creating payment:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.updatePayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { employee_id, prix_par_piece, quantite } = req.body;

        console.log('Update payment:', { id, employee_id, prix_par_piece, quantite });

        // Vérifier si le paiement existe
        const existingPayment = await Employee2PaymentModel.getById(id);
        if (!existingPayment) {
            return res.status(404).json({
                success: false,
                error: 'Paiement non trouvé'
            });
        }

        if (!employee_id || !prix_par_piece || !quantite) {
            return res.status(400).json({
                success: false,
                error: 'Tous les champs sont requis pour la mise à jour'
            });
        }

        await Employee2PaymentModel.update(id, { employee_id, prix_par_piece, quantite });
        res.json({ success: true, message: 'Paiement mis à jour avec succès' });
    } catch (err) {
        console.error('Error updating payment:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.deletePayment = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('Delete payment id:', id);

        // Vérifier si le paiement existe
        const existingPayment = await Employee2PaymentModel.getById(id);
        if (!existingPayment) {
            return res.status(404).json({
                success: false,
                error: 'Paiement non trouvé'
            });
        }

        await Employee2PaymentModel.delete(id);
        res.json({ success: true, message: 'Paiement supprimé avec succès' });
    } catch (err) {
        console.error('Error deleting payment:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};