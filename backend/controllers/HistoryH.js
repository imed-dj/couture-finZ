const EmployeeHPayment = require('../models/HistoryH');
exports.getByEmployee = async (req, res) => {
    try {
        const { employee_id } = req.query;
        if (!employee_id) {
            return res.status(400).json({ message: 'employee_id est requis' });
        }

        const payments = await EmployeeHPayment.getByEmployee(employee_id);
        res.json({ payments });
    } catch (err) {
        console.error("❌ Erreur getByEmployee:", err);
        res.status(500).json({ message: err.message });
    }
};
exports.getAll = async (req, res) => {
    try {
        const filters = {
            employee_name: req.query.employee_name || null,
            start_date: req.query.start_date || null,
            end_date: req.query.end_date || null,
        };

        const payments = await EmployeeHPayment.getAll(filters);
        res.json({ success: true, payments });
    } catch (err) {
        console.error("Error fetching H payments:", err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.create = async (req, res) => {
    try {
        await EmployeeHPayment.create(req.body);
        res.json({ success: true, message: "Paiement H créé avec succès." });
    } catch (err) {
        console.error("Error creating H payment:", err);
        res.status(500).json({ success: false, error: err.message });
    }
};
