const Stock = require('../models/stockModel');

// GET /api/stocks
exports.getStocks = async (req, res) => {
    try {
        const stocks = await Stock.getAllStocks();
        res.json(stocks);
    } catch (err) {
        console.error('Error fetching stocks:', err);
        res.status(500).json({ message: 'Server error' });
    }
};