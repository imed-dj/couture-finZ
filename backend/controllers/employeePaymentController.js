const EmployeePayment = require('../models/employeePaymentModel');

exports.getAllEmployeePayments = async (req, res) => {
    try {
        const filters = {
            employee_name: req.query.employee_name || null,
            matla_id: req.query.matla_id || null,
            start_date: req.query.start_date || null,
            end_date: req.query.end_date || null
        };
        const data = await EmployeePayment.getAll(filters);
        res.json(data);
    } catch (err) {
        console.error('Error in getAllEmployeePayments:', err);
        res.status(500).json({ error: 'Erreur serveur', details: err.message });
    }
};

exports.createEmployeePayment = async (req, res) => {
    try {
        const requiredFields = ['employee_id', 'matla_id', 'fsala_id', 'prix_par_piece', 'quantite_utilisee'];
        for (const field of requiredFields) {
            if (!req.body[field]) {
                return res.status(400).json({ error: `Le champ ${field} est requis` });
            }
        }
        const id = await EmployeePayment.create(req.body);
        res.status(201).json({
            message: 'Paiement créé et quantité mise à jour avec succès',
            id
        });
    } catch (err) {
        console.error('Error in createEmployeePayment:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.updateEmployeePayment = async (req, res) => {
    try {
        const updated = await EmployeePayment.update(req.params.id, req.body);
        res.json({ message: 'Paiement modifié avec succès' });
    } catch (err) {
        console.error('Erreur update:', err);
        res.status(500).json({ error: err.message });
    }
};

exports.deleteEmployeePayment = async (req, res) => {
    try {
        const deleted = await EmployeePayment.delete(req.params.id);
        if (deleted) {
            res.json({ message: 'Deleted' });
        } else {
            res.status(404).json({ message: 'Not found' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


