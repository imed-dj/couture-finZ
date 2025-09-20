const db = require('../db');

const EmployeePayment = {
    async getAll(filters) {
        try {
            let query = `
                SELECT
                    ep.*,
                    e.first_name,
                    e.last_name,
                    m.nom_matla,
                    f.taille,
                    f.type as fsala_type,
                    f.quantite_par_taille_totale,
                    f.quantite_par_taille_utilisee,
                    f.quantite_par_taille_reste,
                    f.statut,
                    ep.prix_par_piece,
                    ep.date_operation
                FROM employee_payment ep
                         JOIN employee_y e ON ep.employee_id = e.id
                         JOIN matla m ON ep.matla_id = m.id
                         JOIN fsala f ON ep.fsala_id = f.id
                WHERE 1 = 1
            `;

            const params = [];

            if (filters.employee_name) {
                query += ` AND (e.first_name LIKE ? OR e.last_name LIKE ?)`;
                params.push(`%${filters.employee_name}%`, `%${filters.employee_name}%`);
            }

            if (filters.matla_id) {
                query += ` AND ep.matla_id = ?`;
                params.push(filters.matla_id);
            }

            if (filters.matla_nom) {
                query += ` AND m.nom_matla LIKE ?`;
                params.push(`%${filters.matla_nom}%`);
            }

            if (filters.fsala_type) {
                query += ` AND f.type = ?`;
                params.push(filters.fsala_type);
            }

            if (filters.taille) {
                query += ` AND f.taille = ?`;
                params.push(filters.taille);
            }



            if (filters.start_date && filters.end_date) {
                query += ` AND ep.date_operation BETWEEN ? AND ?`;
                params.push(filters.start_date, filters.end_date);
            }

            query += ` ORDER BY ep.date_operation DESC`;
            const [rows] = await db.query(query, params);
            return rows;
        } catch (error) {
            throw new Error("Impossible de récupérer les paiements.");
        }
    },
    async create(data) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [[fsala]] = await connection.query(
                `SELECT quantite_par_taille_utilisee, quantite_par_taille_totale FROM fsala WHERE id = ?`,
                [data.fsala_id]
            );

            if (!fsala) throw new Error('Fsala introuvable');

            const used = Number(fsala.quantite_par_taille_utilisee);
            const total = Number(fsala.quantite_par_taille_totale);
            const newUsed = used + Number(data.quantite_utilisee);

            if (newUsed > total) {
                throw new Error('Quantité utilisée dépasse le stock disponible');
            }

            await connection.query(
                `INSERT INTO employee_payment
                (employee_id, matla_id, fsala_id, prix_par_piece, quantite_utilisee, date_operation)
                VALUES (?, ?, ?, ?, ?, NOW())`,
                [data.employee_id, data.matla_id, data.fsala_id, data.prix_par_piece, data.quantite_utilisee]
            );

            const statut = (newUsed >= total) ? 'terminé' : 'en cours';

            await connection.query(
                `UPDATE fsala SET quantite_par_taille_utilisee = ?, statut = ? WHERE id = ?`,
                [newUsed, statut, data.fsala_id]
            );

            await connection.commit();
            connection.release();
            return true;
        } catch (err) {
            await connection.rollback();
            connection.release();
            throw err;
        }
    },

    async update(id, data) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [[oldRow]] = await connection.query(
                `SELECT quantite_utilisee, fsala_id FROM employee_payment WHERE id = ?`,
                [id]
            );
            if (!oldRow) throw new Error('Paiement introuvable');

            const fsalaId = oldRow.fsala_id;
            const ancienne = Number(oldRow.quantite_utilisee);
            const nouvelle = Number(data.quantite_utilisee);
            const difference = nouvelle - ancienne;

            const [[fsala]] = await connection.query(
                `SELECT quantite_par_taille_utilisee, quantite_par_taille_totale FROM fsala WHERE id = ?`,
                [fsalaId]
            );

            const newUsed = fsala.quantite_par_taille_utilisee + difference;
            if (newUsed < 0 || newUsed > fsala.quantite_par_taille_totale) {
                throw new Error('Quantité invalide');
            }

            const statut = (newUsed >= fsala.quantite_par_taille_totale) ? 'terminé' : 'en cours';

            await connection.query(
                `UPDATE employee_payment
                 SET employee_id = ?, matla_id = ?, fsala_id = ?, prix_par_piece = ?, quantite_utilisee = ?
                 WHERE id = ?`,
                [data.employee_id, data.matla_id, fsalaId, data.prix_par_piece, nouvelle, id]
            );

            await connection.query(
                `UPDATE fsala SET quantite_par_taille_utilisee = ?, statut = ? WHERE id = ?`,
                [newUsed, statut, fsalaId]
            );

            await connection.commit();
            connection.release();
            return true;
        } catch (err) {
            await connection.rollback();
            connection.release();
            throw err;
        }
    },

    async delete(id) {

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [[row]] = await connection.query(
                `SELECT fsala_id, quantite_utilisee FROM employee_payment WHERE id = ?`,
                [id]
            );
            if (!row) throw new Error('Paiement introuvable');

            await connection.query(`DELETE FROM employee_payment WHERE id = ?`, [id]);

            const [[fsala]] = await connection.query(
                `SELECT quantite_par_taille_utilisee, quantite_par_taille_totale FROM fsala WHERE id = ?`,
                [row.fsala_id]
            );

            const newUsed = fsala.quantite_par_taille_utilisee - row.quantite_utilisee;
            const statut = (newUsed >= fsala.quantite_par_taille_totale) ? 'terminé' : 'en cours';

            await connection.query(
                `UPDATE fsala SET quantite_par_taille_utilisee = ?, statut = ? WHERE id = ?`,
                [newUsed, statut, row.fsala_id]
            );

            await connection.commit();
            connection.release();
            return true;
        } catch (err) {
            await connection.rollback();
            connection.release();
            throw err;
        }
    }


};

module.exports = EmployeePayment;
