const db = require('../db');

exports.getAll = async () => {
     // récupère le pool
    const [rows] = await db.query('SELECT * FROM employee_y_payment_summary');
    return rows;
};

exports.getByEmployeeId = async (employee_id) => {
     // récupère le pool
    const [rows] = await db.query(
        'SELECT * FROM employee_y_payment_summary WHERE employee_id = ?',
        [employee_id]
    );
    return rows[0];
};
