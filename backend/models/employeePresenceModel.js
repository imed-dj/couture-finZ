const db = require('../db');

// Ajouter une présence
exports.addPresence = async ({ employee_id, date, status, note }) => {
    const sql = `
        INSERT INTO employee_presences (employee_id, date, status, note)
        VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.query(sql, [employee_id, date, status, note]);
    return result;
};

exports.getPresencesByDate = async (date) => {
    const sql = `
        SELECT
            ep.id AS presence_id,
            ep.employee_id,
            ep.date,
            ep.status,
            ep.note,
            e.first_name,
            e.last_name
        FROM employee_presences ep
                 JOIN employee_j e ON ep.employee_id = e.id
        WHERE ep.date = ?
    `;
    const [rows] = await db.query(sql, [date]);
    return rows;
};

// Récupérer toutes les présences d’un employé
exports.getPresencesByEmployee = async (employee_id) => {
    const sql = `
        SELECT * FROM employee_presences WHERE employee_id = ?
        ORDER BY date DESC
    `;
    const [rows] = await db.query(sql, [employee_id]);
    return rows;
};

// Calculer le résumé des présences (nombre total par type)
exports.getPresenceSummary = async (employee_id) => {
    const sql = `
        SELECT
            SUM(CASE WHEN status = 'full_day' THEN 1 ELSE 0 END) AS full_days,
            SUM(CASE WHEN status = 'half_day' THEN 1 ELSE 0 END) AS half_days,
            SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent_days
        FROM employee_presences
        WHERE employee_id = ?
    `;
    const [rows] = await db.query(sql, [employee_id]);
    return rows[0];
};


// Récupérer toutes les présences (tous les employés, toutes les dates)
exports.getAllPresences = async () => {
    const sql = `
        SELECT
            ep.id AS presence_id,
            ep.employee_id,
            DATE(ep.date) AS date,         -- <--- ici on renvoie seulement la date (YYYY-MM-DD)            ep.status,
           ep.status,
            ep.note,
            e.first_name,
            e.last_name
        FROM employee_presences ep
        JOIN employee_j e ON ep.employee_id = e.id
        ORDER BY ep.date DESC
    `;
    const [rows] = await db.query(sql);
    return rows;
};
