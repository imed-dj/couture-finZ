const db = require('../db');

async function getAllMatla() {
    const [rows] = await db.query('SELECT * FROM matla');
    return rows;
}

async function getMatlaById(id) {
    
    const [rows] = await db.query('SELECT * FROM matla WHERE id = ?', [id]);
    return rows[0];
}

async function getMatlaByStatus(statut) {
    try {
        
        console.log("🔍 Requête SQL envoyée :", 'SELECT * FROM matla WHERE statut = ?', [statut]);
        const [rows] = await db.query('SELECT * FROM matla WHERE statut = ?', [statut]);
        console.log("🔢 Nombre de résultats trouvés :", rows.length);
        return rows;
    } catch (err) {
        console.error("❌ Erreur SQL :", err);
        throw err;
    }
}

async function createMatla(data) {
    
    const {
        nom_matla,
        type_tissu,
        prix_metre,
        quantite_rouleaux,
        quantite_bale = 0,
        quantite_metre,
        matla,
        statut = 'en cours',
        produit_id
    } = data;

    const prix_total = prix_metre * quantite_metre;

    // 1. Récupérer le produit (rouleaux_par_balle)
    const [produitRows] = await db.query(
        'SELECT rouleaux_par_balle FROM produits WHERE id = ?',
        [produit_id]
    );
    if (produitRows.length === 0) {
        throw new Error("Produit introuvable");
    }
    const rouleauxParBalle = produitRows[0].rouleaux_par_balle;

    // 2. Calculer rouleaux requis
    const rouleaux_requis = (quantite_bale * rouleauxParBalle) + quantite_rouleaux;

    // 3. Vérifier stock
    const [stockRows] = await db.query(
        'SELECT * FROM stocks WHERE produit_id = ?',
        [produit_id]
    );
    if (stockRows.length === 0) {
        throw new Error("Aucun stock trouvé pour ce produit");
    }

    const stockActuel = stockRows[0].quantite_rouleau;

    if (stockActuel < rouleaux_requis) {
        throw new Error("Stock insuffisant");
    }

    // 4. Insérer dans matla
    const [result] = await db.query(
        `INSERT INTO matla 
         (nom_matla, type_tissu, prix_metre, quantite_rouleaux, quantite_bale, quantite_metre, matla, statut, prix_total, produit_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [nom_matla, type_tissu, prix_metre, quantite_rouleaux, quantite_bale, quantite_metre, matla, statut, prix_total, produit_id]
    );

    // 5. Mettre à jour le stock
    await db.query(
        'UPDATE stocks SET quantite_rouleau = quantite_rouleau - ? WHERE produit_id = ?',
        [rouleaux_requis, produit_id]
    );

    return { id: result.insertId, ...data, prix_total };
}

async function updateMatla(id, data) {
    
    const {
        nom_matla,
        type_tissu,
        prix_metre,
        quantite_rouleaux,
        quantite_bale,
        quantite_metre,
        matla,
        statut
    } = data;

    const prix_total = prix_metre * quantite_metre;

    await db.query(
        `UPDATE matla
         SET nom_matla = ?, type_tissu = ?, prix_metre = ?, quantite_rouleaux = ?, quantite_bale = ?, quantite_metre = ?, matla = ?, statut = ?, prix_total = ?
         WHERE id = ?`,
        [nom_matla, type_tissu, prix_metre, quantite_rouleaux, quantite_bale, quantite_metre, matla, statut, prix_total, id]
    );

    return { id, ...data, prix_total };
}

async function deleteMatla(id) {
    
    await db.query('DELETE FROM matla WHERE id = ?', [id]);
    return { success: true };
}

module.exports = {
    getAllMatla,
    getMatlaById,
    getMatlaByStatus,
    createMatla,
    updateMatla,
    deleteMatla
};