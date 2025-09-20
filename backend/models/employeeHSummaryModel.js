const db = require('../db');

exports.getAll = async () => {
    const [rows] = await db.query('SELECT * FROM employee_h_payment_summary');
    return rows;
};

exports.getByEmployeeId = async (employee_id) => {
    const [rows] = await db.query(
        'SELECT * FROM employee_h_payment_summary WHERE employee_id = ?',
        [employee_id]
    );
    return rows[0];
};
