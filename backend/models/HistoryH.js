const db = require('../db');

const EmployeeHPayment = {
    async getByEmployee(employee_id) {
        try {
            const [rows] = await db.query(
                `SELECT id, montant, description, date_operation 
                 FROM historique_employee_h_payment 
                 WHERE employee_id = ? 
                 ORDER BY date_operation DESC`,
                [employee_id]
            );
            return rows;
        } catch (err) {
            throw new Error("Erreur lors de la récupération des paiements H.");
        }
    },


    async getAll(filters) {
        try {
            let query = `
                SELECT
                    ep.*,
                    e.first_name,
                    e.last_name
                FROM historique_employee_h_payment ep
                         JOIN employee_h e ON ep.employee_id = e.id
                WHERE 1=1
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

            const [rows] = await db.query(query, params);
            return rows;
        } catch (error) {
            throw new Error("Impossible de récupérer les paiements (H).");
        }
    },

    async create(data) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            await connection.query(
                `INSERT INTO historique_employee_h_payment
                (employee_id, montant, description, date_operation)
                VALUES (?, ?, ?, NOW())`,
                [data.employee_id, data.montant, data.description || null]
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
};

module.exports = EmployeeHPayment;
