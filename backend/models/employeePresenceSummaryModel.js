const db = require('../db');

// Obtenir le résumé global des présences de tous les employés
exports.getAllSummaries = async () => {
    
    const [rows] = await db.query('SELECT * FROM employee_presence_summary');
    return rows;
};

// Obtenir le résumé de présence pour un seul employé
exports.getSummaryById = async (employee_id) => {
    
    const [rows] = await db.query(
        'SELECT * FROM employee_presence_summary WHERE employee_id = ?',
        [employee_id]
    );
    return rows[0];
};
