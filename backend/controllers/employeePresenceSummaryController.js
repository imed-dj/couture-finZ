const model = require('../models/employeePresenceSummaryModel');

exports.getAll = async (req, res) => {
    try {
        const summaries = await model.getAllSummaries();
        res.json({ success: true, summaries });
    } catch (err) {
        console.error('Error fetching all summaries:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const { id } = req.params;
        const summary = await model.getSummaryById(id);
        res.json({ success: true, summary });
    } catch (err) {
        console.error('Error fetching summary:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};
