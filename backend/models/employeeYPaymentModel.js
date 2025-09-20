const db = require('../db');

exports.create = async (data) => {
    const {
        employee_id,
        prix_par_piece,
        quantite_utilisee
    } = data;

    const amount_due = prix_par_piece * quantite_utilisee;
    const amount_paid = 0;
    const note = null;

    const date = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    

    // Vérifie s’il y a déjà une ligne pour cet employee
    const [existing] = await db.execute(
        'SELECT id, amount_due, amount_paid FROM employee_y_payments WHERE employee_id = ?',
        [employee_id]
    );

    if (existing.length > 0) {
        const current = existing[0];
        const new_due = current.amount_due + amount_due;

        await db.execute(
            'UPDATE employee_y_payments SET amount_due = ?, note = ? WHERE id = ?',
            [new_due, note || null, current.id]
        );

        return { updated: true, new_due };
    } else {
        const sql = `
            INSERT INTO employee_y_payments (employee_id, amount_due, amount_paid, date, note)
            VALUES (?, ?, ?, ?, ?)
        `;

        const [result] = await db.execute(sql, [
            employee_id,
            amount_due,
            amount_paid,
            date,
            note
        ]);

        return { created: true, id: result.insertId };
    }
};

exports.updatePayment = async (employee_id, amount) => {
    

    // Obtenir l'enregistrement actuel
    const [rows] = await db.execute(
        'SELECT amount_due, amount_paid FROM employee_y_payments WHERE employee_id = ?',
        [employee_id]
    );

    if (rows.length === 0) return null;

    const { amount_due, amount_paid } = rows[0];
    const totalPaid = amount_paid + amount;

    if (totalPaid > amount_due) {
        return { error: `Montant payé dépasse le dû. Il reste ${amount_due - amount_paid} DA.` };
    }

    if (totalPaid === amount_due) {
        // Paiement complet : reset à 0
        await db.execute(
            'UPDATE employee_y_payments SET amount_due = 0, amount_paid = 0 WHERE employee_id = ?',
            [employee_id]
        );
    } else {
        // Paiement partiel
        await db.execute(
            'UPDATE employee_y_payments SET amount_paid = ? WHERE employee_id = ?',
            [totalPaid, employee_id]
        );
    }

    return { success: true, new_paid: totalPaid };
};




exports.getAll = async () => {
    
    const [rows] = await db.query('SELECT * FROM employee_y_payments');
    return rows;
};

exports.getByEmployeeId = async (employee_id) => {
    
    const [rows] = await db.query(
        'SELECT * FROM employee_y_payments WHERE employee_id = ?',
        [employee_id]
    );
    return rows;
};