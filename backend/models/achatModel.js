const db = require('../db');

// Helper function to format dates
function formatDateForFrontend(date) {
    if (!date) return null;

    // If it's already in YYYY-MM-DD format
    if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return date;
    }

    // If it's a Date object or ISO string
    const d = new Date(date);
    if (isNaN(d.getTime())) {
        return null; // Invalid date
    }
    return d.toISOString().split('T')[0];
}
exports.createAchat = async ({ date_achat, etat_paiement, montant_paye, adresse_fournisseur, prix_total }) => {
    

    if (!date_achat) throw new Error('Date is required');
    if (!adresse_fournisseur) throw new Error('Supplier address is required');

    const purchaseData = {
        date_achat: date_achat || new Date().toISOString().split('T')[0],
        etat_paiement: etat_paiement || 'non_paye',
        montant_paye: montant_paye || 0,
        adresse_fournisseur: adresse_fournisseur,
        prix_total: prix_total || 0
    };

    let connection;
    try {
        // Get a connection from the pool
        connection = await db.getConnection();
        await connection.beginTransaction();

        // Create the purchase
        const [result] = await connection.query(`
                    INSERT INTO achats (date_achat, etat_paiement, montant_paye, adresse_fournisseur, prix_total)
                    VALUES (?, ?, ?, ?, ?)`,
            [
                purchaseData.date_achat,
                purchaseData.etat_paiement,
                purchaseData.montant_paye,
                purchaseData.adresse_fournisseur,
                purchaseData.prix_total
            ]
        );

        await connection.commit();
        return result.insertId;
    } catch (err) {
        if (connection) await connection.rollback();
        console.error('Database error:', err);
        throw new Error('Failed to create purchase');
    } finally {
        if (connection) connection.release();
    }
};

exports.addAchatItem = async ({
                                  achat_id, produit_id, type,
                                  quantite_rouleau, quantite_balle,
                                  prix_rouleau, prix_balle
                              }) => {
    
    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        // 1. Add the purchase item
        await connection.query(`
                    INSERT INTO achat_items (
                        achat_id, produit_id, type,
                        quantite_rouleau, quantite_balle,
                        prix_rouleau, prix_balle
                    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                achat_id, produit_id, type,
                quantite_rouleau, quantite_balle,
                prix_rouleau, prix_balle
            ]
        );

        // 2. Get product info
        const [produit] = await connection.query(
            'SELECT rouleaux_par_balle FROM produits WHERE id = ?',
            [produit_id]
        );

        if (!produit.length) throw new Error('Product not found');
        const rouleaux_par_balle = produit[0].rouleaux_par_balle || 1;
        const totalRouleaux = quantite_rouleau + (quantite_balle * rouleaux_par_balle);

        // 3. Update stock
        await updateStock(connection, produit_id, totalRouleaux);

        await connection.commit();
    } catch (err) {
        if (connection) await connection.rollback();
        console.error('Error adding purchase item:', err);
        throw new Error('Failed to add purchase item');
    } finally {
        if (connection) connection.release();
    }
};

async function updateStock(connection, produit_id, rouleauxToAdd) {
    const [stock] = await connection.query(
        'SELECT * FROM stocks WHERE produit_id = ?',
        [produit_id]
    );

    if (stock.length > 0) {
        await connection.query(`
            UPDATE stocks 
            SET quantite_rouleau = quantite_rouleau + ?
            WHERE produit_id = ?`,
            [rouleauxToAdd, produit_id]
        );
    } else {
        await connection.query(`
            INSERT INTO stocks (produit_id, quantite_rouleau)
            VALUES (?, ?)`,
            [produit_id, rouleauxToAdd]
        );
    }
}

exports.updateAchat = async (id, {
    date_achat, etat_paiement,
    montant_paye, adresse_fournisseur,
    prix_total
}) => {
    
    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [result] = await connection.query(`
                    UPDATE achats
                    SET date_achat = ?,
                        etat_paiement = ?,
                        montant_paye = ?,
                        adresse_fournisseur = ?,
                        prix_total = ?
                    WHERE id = ?`,
            [date_achat, etat_paiement, montant_paye, adresse_fournisseur, prix_total, id]
        );

        await connection.commit();
        return result.affectedRows;
    } catch (err) {
        if (connection) await connection.rollback();
        console.error('Error updating purchase:', err);
        throw new Error('Échec de la mise à jour de l\'achat');
    } finally {
        if (connection) connection.release();
    }
};

exports.deleteAchatItems = async (achat_id) => {
    
    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [items] = await connection.query('SELECT * FROM achat_items WHERE achat_id = ?', [achat_id]);

        for (const item of items) {
            const [produit] = await connection.query('SELECT rouleaux_par_balle FROM produits WHERE id = ?', [item.produit_id]);
            if (!produit.length) continue;

            const rouleaux_par_balle = produit[0].rouleaux_par_balle || 1;
            const totalRouleaux = item.quantite_rouleau + (item.quantite_balle * rouleaux_par_balle);

            await connection.query(`
                        UPDATE stocks
                        SET quantite_rouleau = quantite_rouleau - ?
                        WHERE produit_id = ?`,
                [totalRouleaux, item.produit_id]
            );
        }

        await connection.query('DELETE FROM achat_items WHERE achat_id = ?', [achat_id]);

        await connection.commit();
    } catch (err) {
        if (connection) await connection.rollback();
        console.error('Error deleting purchase items:', err);
        throw new Error('Échec de suppression des items de l\'achat');
    } finally {
        if (connection) connection.release();
    }
};

exports.getAllAchats = async ({ offset = 0, etat_paiement, search }) => {
    
    let whereClause = 'WHERE 1';
    const params = [];

    if (etat_paiement) {
        whereClause += ' AND a.etat_paiement = ?';
        params.push(etat_paiement);
    }

    if (search) {
        whereClause += ' AND a.adresse_fournisseur LIKE ?';
        params.push(`%${search}%`);
    }

    params.push(50); // LIMIT
    params.push(offset); // OFFSET

    const [rows] = await db.query(`
        SELECT
            a.id,
            a.date_achat,
            a.etat_paiement,
            a.montant_paye,
            a.adresse_fournisseur,
            a.prix_total
        FROM achats a
            ${whereClause}
        ORDER BY a.date_achat DESC
            LIMIT ? OFFSET ?
    `, params);


    return rows;
};

exports.getAchatById = async (id) => {
    
    const [achatRows] = await db.query('SELECT * FROM achats WHERE id = ?', [id]);
    const [itemRows] = await db.query('SELECT * FROM achat_items WHERE achat_id = ?', [id]);

    // Format date to YYYY-MM-DD
    if (achatRows[0]) {
        const rawDate = achatRows[0].date_achat;
        achatRows[0].date_achat = formatDateForFrontend(rawDate);
    }

    return { achat: achatRows[0], items: itemRows };
};

