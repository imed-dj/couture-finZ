const employeeHPaymentSummaryModel = require('../models/employeeHSummaryModel');

// GET /api/employee-payment-summary
exports.getAllSummaries = async (req, res) => {
    try {
        const summaries = await employeeHPaymentSummaryModel.getAll();
        res.json({ success: true, data: summaries });
    } catch (error) {
        console.error('Error fetching payment summaries:', error);
        res.status(500).json({ success: false, error: 'Erreur serveur' });
    }
};

// GET /api/employee-payment-summary/:id
exports.getSummaryByEmployeeId = async (req, res) => {
    const { id } = req.params;  // 👈 ici c'était le problème
    try {
        const summary = await employeeHPaymentSummaryModel.getByEmployeeId(id);
        if (!summary) {
            return res.status(404).json({ success: false, message: 'Aucun résumé trouvé pour cet employé.' });
        }
        res.json({ success: true, data: summary });
    } catch (error) {
        console.error(`Error fetching summary for employee ${id}:`, error);
        res.status(500).json({ success: false, error: 'Erreur serveur' });
    }
};

