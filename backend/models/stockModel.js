const db = require('../db');

// Get all stocks with product details
exports.getAllStocks = async () => {
    
    const [rows] = await db.query(`
        SELECT stocks.*, produits.nom AS produit_nom
        FROM stocks
        JOIN produits ON stocks.produit_id = produits.id
        ORDER BY produits.nom
    `);
    return rows;
};