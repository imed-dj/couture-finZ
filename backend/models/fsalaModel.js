const db = require('../db');

async function getAllFsala(query) {
    
    const [rows] = await db.query('SELECT * FROM fsala');
    return rows;
}

async function getFsalaByStatus(status) {
    
    const [rows] = await db.query('SELECT * FROM fsala WHERE statut = ?', [status]);
    return rows;
}

async function createFsala(data) {
    
    const {
        matla_id,
        date = new Date(),
        type,
        taille,
        quantite_par_taille_totale,
        quantite_par_taille_utilisee = 0, // Valeur par défaut
        quantite_totale = quantite_par_taille_totale - (quantite_par_taille_utilisee || 0), // Calcul automatique
        prix_par_piece,
        statut = (quantite_totale <= 0) ? 'terminé' : 'en cours' // Détermination automatique du statut
    } = data;

    const [result] = await db.query(
        `INSERT INTO fsala
         (matla_id, date, type, taille, quantite_par_taille_totale,
          quantite_par_taille_utilisee, quantite_totale, prix_par_piece, statut)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            matla_id,
            date,
            type,
            taille,
            quantite_par_taille_totale,
            quantite_par_taille_utilisee,
            quantite_totale,
            prix_par_piece,
            statut
        ]
    );

    return { id: result.insertId };
}

async function updateFsala(id, data) {
    
    const {
        matla_id,
        date,
        type,
        taille,
        quantite_par_taille_totale,
        quantite_par_taille_utilisee,
        prix_par_piece
    } = data;

    // Calculer la quantité totale et déterminer le statut automatiquement
    const quantite_totale = quantite_par_taille_totale - quantite_par_taille_utilisee;
    const statut = (quantite_totale <= 0) ? 'terminé' : 'en cours';

    await db.query(
        `UPDATE fsala
         SET matla_id = ?, date = ?, type = ?, taille = ?,
             quantite_par_taille_totale = ?, quantite_par_taille_utilisee = ?,
             quantite_totale = ?, prix_par_piece = ?, statut = ?
         WHERE id = ?`,
        [
            matla_id,
            date,
            type,
            taille,
            quantite_par_taille_totale,
            quantite_par_taille_utilisee,
            quantite_totale,
            prix_par_piece,
            statut,
            id
        ]
    );
}

// Vous pouvez supprimer la fonction checkAndUpdateStatus car elle n'est plus nécessaire

async function deleteFsala(id) {
    
    await db.query('DELETE FROM fsala WHERE id = ?', [id]);
}
exports.getFsalaByStatus = async (status) => {
    const [rows] = await db.query(
        'SELECT * FROM fsala WHERE statut = ?',
        [status]
    );
    return rows;
};


module.exports = {
    getAllFsala,
    getFsalaByStatus,
    createFsala,
    updateFsala,
    deleteFsala,
};