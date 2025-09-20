const db = require('../db');

const Employee2Payment = {
    async getAll(filters) {
        try {
            let query = `
                SELECT
                    ep.*,
                    e.first_name,
                    e.last_name,
                    ep.prix_par_piece,
                    ep.date_operation,
                    ep.quantite,
                    (ep.prix_par_piece * ep.quantite) as prix_total,
                    ehp.amount_due,
                    ehp.amount_paid
                FROM employee_h_payment ep
                         JOIN employee_h e ON ep.employee_id = e.id
                         LEFT JOIN employee_h_payments ehp ON e.id = ehp.employee_id AND DATE(ep.date_operation) = ehp.date
                WHERE 1 = 1
            `;

            const params = [];

            if (filters.employee_name) {
                query += ` AND (e.first_name LIKE ? OR e.last_name LIKE ?)`;
                params.push(`%${filters.employee_name}%`, `%${filters.employee_name}%`);
            }

            if (filters.start_date && filters.end_date) {
                query += ` AND ep.date_operation BETWEEN ? AND ?`;
                params.push(filters.start_date, filters.end_date);
            }

            query += ` ORDER BY ep.date_operation DESC`;

            console.log('Query:', query);
            console.log('Params:', params);

            const [rows] = await db.query(query, params);
            return rows;
        } catch (error) {
            console.error('Error in getAll:', error);
            throw new Error("Impossible de récupérer les paiements.");
        }
    },

    async getById(id) {
        try {
            const query = `
                SELECT
                    ep.*,
                    e.first_name,
                    e.last_name,
                    ehp.amount_due,
                    ehp.amount_paid
                FROM employee_h_payment ep
                         JOIN employee_h e ON ep.employee_id = e.id
                         LEFT JOIN employee_h_payments ehp ON e.id = ehp.employee_id AND DATE(ep.date_operation) = ehp.date
                WHERE ep.id = ?
            `;
            const [rows] = await db.query(query, [id]);
            return rows[0] || null;
        } catch (error) {
            console.error('Error in getById:', error);
            throw new Error("Impossible de récupérer le paiement.");
        }
    },

    // Fonction pour mettre à jour amount_due dans employee_h_payments
    async updateAmountDue(employeeId, date, amountToAdd) {
        try {
            // Vérifier si une entrée existe déjà pour cet employé et cette date
            const checkQuery = `SELECT id, amount_due FROM employee_h_payments WHERE employee_id = ? AND date = ?`;
            const [existingRows] = await db.query(checkQuery, [employeeId, date]);

            if (existingRows.length > 0) {
                // Mettre à jour l'entrée existante
                const newAmountDue = existingRows[0].amount_due + amountToAdd;
                const updateQuery = `UPDATE employee_h_payments SET amount_due = ? WHERE id = ?`;
                await db.query(updateQuery, [newAmountDue, existingRows[0].id]);
            } else {
                // Créer une nouvelle entrée
                const insertQuery = `INSERT INTO employee_h_payments (employee_id, date, amount_due, amount_paid) VALUES (?, ?, ?, 0)`;
                await db.query(insertQuery, [employeeId, date, amountToAdd]);
            }
        } catch (error) {
            console.error('Error updating amount_due:', error);
            throw new Error("Erreur lors de la mise à jour du montant dû");
        }
    },

    // Fonction pour soustraire amount_due dans employee_h_payments
    async subtractAmountDue(employeeId, date, amountToSubtract) {
        try {
            const checkQuery = `SELECT id, amount_due FROM employee_h_payments WHERE employee_id = ? AND date = ?`;
            const [existingRows] = await db.query(checkQuery, [employeeId, date]);

            if (existingRows.length > 0) {
                const newAmountDue = Math.max(0, existingRows[0].amount_due - amountToSubtract);
                const updateQuery = `UPDATE employee_h_payments SET amount_due = ? WHERE id = ?`;
                await db.query(updateQuery, [newAmountDue, existingRows[0].id]);

                // Si amount_due devient 0, on peut supprimer l'entrée
                if (newAmountDue === 0) {
                    const deleteQuery = `DELETE FROM employee_h_payments WHERE id = ?`;
                    await db.query(deleteQuery, [existingRows[0].id]);
                }
            }
        } catch (error) {
            console.error('Error subtracting amount_due:', error);
            throw new Error("Erreur lors de la soustraction du montant dû");
        }
    },

    async create(data) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Calculer le montant total
            const totalAmount = data.prix_par_piece * data.quantite;
            const currentDate = new Date().toISOString().split('T')[0]; // Format YYYY-MM-DD

            // Insérer dans employee_h_payment
            const result = await connection.query(
                `INSERT INTO employee_h_payment
                (employee_id, prix_par_piece, quantite, date_operation)
                VALUES (?, ?, ?, NOW())`,
                [data.employee_id, data.prix_par_piece, data.quantite]
            );

            // Mettre à jour amount_due dans employee_h_payments
            await this.updateAmountDue(data.employee_id, currentDate, totalAmount);

            await connection.commit();
            connection.release();
            return result[0].insertId;
        } catch (err) {
            await connection.rollback();
            connection.release();
            console.error('Error in create:', err);
            throw err;
        }
    },

    async update(id, data) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Récupérer l'ancien paiement pour calculer la différence
            const [oldPaymentRows] = await connection.query(
                `SELECT employee_id, prix_par_piece, quantite, date_operation FROM employee_h_payment WHERE id = ?`,
                [id]
            );

            if (oldPaymentRows.length === 0) {
                throw new Error("Paiement non trouvé");
            }

            const oldPayment = oldPaymentRows[0];
            const oldDate = new Date(oldPayment.date_operation).toISOString().split('T')[0];
            const oldTotal = oldPayment.prix_par_piece * oldPayment.quantite;

            // Calculer le nouveau total
            const newTotal = data.prix_par_piece * data.quantite;
            const newDate = new Date().toISOString().split('T')[0]; // Utiliser la date actuelle ou celle de l'ancien paiement?

            // Mettre à jour le paiement
            await connection.query(
                `UPDATE employee_h_payment 
                 SET employee_id = ?, prix_par_piece = ?, quantite = ?, date_operation = NOW()
                 WHERE id = ?`,
                [data.employee_id, data.prix_par_piece, data.quantite, id]
            );

            // Mettre à jour amount_due
            if (oldDate === newDate && oldPayment.employee_id === data.employee_id) {
                // Même date et même employé, ajuster le montant
                const amountDifference = newTotal - oldTotal;
                if (amountDifference > 0) {
                    await this.updateAmountDue(data.employee_id, newDate, amountDifference);
                } else if (amountDifference < 0) {
                    await this.subtractAmountDue(data.employee_id, newDate, Math.abs(amountDifference));
                }
            } else {
                // Date ou employé différent, soustraire l'ancien et ajouter le nouveau
                await this.subtractAmountDue(oldPayment.employee_id, oldDate, oldTotal);
                await this.updateAmountDue(data.employee_id, newDate, newTotal);
            }

            await connection.commit();
            connection.release();
            return true;
        } catch (err) {
            await connection.rollback();
            connection.release();
            console.error('Error in update:', err);
            throw err;
        }
    },

    async delete(id) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // Récupérer le paiement avant suppression
            const [paymentRows] = await connection.query(
                `SELECT employee_id, prix_par_piece, quantite, date_operation FROM employee_h_payment WHERE id = ?`,
                [id]
            );

            if (paymentRows.length === 0) {
                throw new Error("Paiement non trouvé");
            }

            const payment = paymentRows[0];
            const paymentDate = new Date(payment.date_operation).toISOString().split('T')[0];
            const totalAmount = payment.prix_par_piece * payment.quantite;

            // Supprimer le paiement
            await connection.query(
                `DELETE FROM employee_h_payment WHERE id = ?`,
                [id]
            );

            // Soustraire le montant de amount_due
            await this.subtractAmountDue(payment.employee_id, paymentDate, totalAmount);

            await connection.commit();
            connection.release();
            return true;
        } catch (err) {
            await connection.rollback();
            connection.release();
            console.error('Error in delete:', err);
            throw err;
        }
    }
};

module.exports = Employee2Payment;