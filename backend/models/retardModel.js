const db = require('../db');

// ➤ Créer un retard
exports.create = async ({ employee_id, nom, prenom, date_retard }) => {
    const sql = `
        INSERT INTO retard (employee_id, nom, prenom, date_retard)
        VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [
        employee_id,
        nom,
        prenom,
        date_retard
    ]);
    return result;
};

// ➤ Récupérer tous les retards
exports.getAll = async () => {
    const sql = `
        SELECT r.*, e.first_name, e.last_name
        FROM retard r
                 JOIN employee_j e ON r.employee_id = e.id
        ORDER BY r.date_retard DESC
    `;
    const [rows] = await db.query(sql);
    return rows;
};

// ➤ Récupérer un retard par ID
exports.getById = async (id) => {
    const sql = `
        SELECT r.*, e.first_name, e.last_name
        FROM retard r
                 JOIN employee_j e ON r.employee_id = e.id
        WHERE r.id = ?
    `;
    const [rows] = await db.query(sql, [id]);
    return rows[0];
};

// ➤ Supprimer un retard
exports.delete = async (id) => {
    const sql = `DELETE FROM retard WHERE id = ?`;
    const [result] = await db.query(sql, [id]);
    return result;
};

// ➤ Vérifier si un retard existe déjà pour un employé/date
exports.existsForEmployeeAndDate = async (employee_id, date) => {
    const sql = `
        SELECT * FROM retard 
        WHERE employee_id = ? AND DATE(date_retard) = ?
    `;
    const [rows] = await db.query(sql, [employee_id, date]);
    return rows.length > 0;
};
