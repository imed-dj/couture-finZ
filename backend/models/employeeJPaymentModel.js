const db = require('../db');

exports.create = async (data) => {
    const {
        employee_id,
        amount_due,
        amount_paid,
        date,
        note
    } = data;


    const sql = `
        INSERT INTO employee_payments (employee_id, amount_due, amount_paid, date, note)
        VALUES (?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(sql, [
        employee_id,
        amount_due,
        amount_paid,
        date,
        note
    ]);

    return result;
};

exports.getAll = async () => {
    const [rows] = await db.query('SELECT * FROM employee_payments');
    return rows;
};

exports.getByEmployeeId = async (employee_id) => {
    const [rows] = await db.query(
        'SELECT * FROM employee_payments WHERE employee_id = ?',
        [employee_id]
    );
    return rows;
};


exports.updatePayment = async (employee_id, amount) => {

    // Obtenir l'enregistrement actuel
    const [rows] = await db.execute(
        'SELECT amount_due, amount_paid FROM employee_payments WHERE employee_id = ?',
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
            'UPDATE employee_payments SET amount_due = 0, amount_paid = 0 WHERE employee_id = ?',
            [employee_id]
        );

        // 🟡 Réinitialiser le nombre de jours travaillés à 0
        await db.execute(
            'UPDATE employee_j SET days_worked = 0 WHERE id = ?',
            [employee_id]
        );
    } else {
        // Paiement partiel
        await db.execute(
            'UPDATE employee_payments SET amount_paid = ? WHERE employee_id = ?',
            [totalPaid, employee_id]
        );
    }

    return { success: true, new_paid: totalPaid };
};


exports.update = async (id, paymentData) => {

    // Build dynamic query based on provided fields
    const fields = [];
    const values = [];

    if (paymentData.amount_due !== undefined) {
        fields.push('amount_due = ?');
        values.push(paymentData.amount_due);
    }

    if (paymentData.amount_paid !== undefined) {
        fields.push('amount_paid = ?');
        values.push(paymentData.amount_paid);
    }

    if (paymentData.date !== undefined) {
        fields.push('date = ?');
        values.push(paymentData.date);
    }

    if (paymentData.note !== undefined) {
        fields.push('note = ?');
        values.push(paymentData.note);
    }

    if (fields.length === 0) {
        throw new Error('No fields to update');
    }

    values.push(id); // Add ID for WHERE clause

    const query = `UPDATE employee_payments SET ${fields.join(', ')} WHERE id = ?`;

    const [result] = await db.execute(query, values);

    if (result.affectedRows === 0) {
        throw new Error('Payment record not found');
    }

    return result;
};

exports.addPrime = async (employee_id, prime_amount) => {
    try {
        // Vérifier si l'employé existe dans les paiements
        const [rows] = await db.execute(
            'SELECT amount_due FROM employee_payments WHERE employee_id = ?',
            [employee_id]
        );
        if (rows.length === 0) {
            return { error: "Aucun enregistrement trouvé pour cet employé" };
        }

        const currentAmountDue = rows[0].amount_due || 0;
        const newAmountDue = currentAmountDue + prime_amount;

        // Mettre à jour le montant dû dans employee_payments
        await db.execute(
            'UPDATE employee_payments SET amount_due = ? WHERE employee_id = ?',
            [newAmountDue, employee_id]
        );



        return {
            success: true,
            new_amount_due: newAmountDue,
            prime_added: prime_amount
        };
    } catch (error) {
        console.error('Erreur modèle addPrime:', error);
        throw error;
    }
};
