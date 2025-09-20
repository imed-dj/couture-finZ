const db = require('../db');

exports.getAllProduits = async () => {
    
    const [rows] = await db.query(`SELECT * FROM produits ORDER BY nom`);
    return rows;
};

exports.getProduitById = async (id) => {
    
    const [rows] = await db.query(`SELECT * FROM produits WHERE id = ?`, [id]);
    return rows[0];
};

exports.createProduit = async ({ nom, rouleaux_par_balle }) => {
    
    const [result] = await db.query(`
        INSERT INTO produits (nom, rouleaux_par_balle)
        VALUES (?, ?)`, [nom, rouleaux_par_balle]);
    return result.insertId;
};

exports.updateProduit = async (id, data) => {
    
    const [result] = await db.query(`
        UPDATE produits SET nom = ?, rouleaux_par_balle = ?
        WHERE id = ?`, [data.nom, data.rouleaux_par_balle, id]);
    return result.affectedRows;
};

exports.deleteProduit = async (id) => {
    

    // Check if product exists in stock with non-zero quantity
    const [stock] = await db.query(
        'SELECT quantite_rouleau FROM stocks WHERE produit_id = ?',
        [id]
    );

    if (stock.length && stock[0].quantite_rouleau > 0) {
        const error = new Error('Impossible de supprimer : produit encore en stock');
        error.code = 'PRODUCT_IN_STOCK';
        throw error;
    }

    // If safe, delete the product
    const [result] = await db.query(
        'DELETE FROM produits WHERE id = ?',
        [id]
    );

    return result.affectedRows;
};

