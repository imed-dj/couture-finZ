const db = require("../db");

exports.create = async (data) => {
    const {
        first_name,
        last_name,
        phone,
        address,
        price_per_day,
        role,
        days_worked,
        absences
    } = data;

    

    const sql = `
        INSERT INTO employee_j
        (first_name, last_name, phone, address, price_per_day, role, days_worked, absences)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(sql, [
        first_name,
        last_name,
        phone,
        address,
        price_per_day,
        role,
        days_worked ?? 0,
        absences ?? 0
    ]);

    return result;
};
exports.getAll = async (date = null) => {
    if (date) {
        // Retourner seulement les employés NON pointés pour cette date
        const [rows] = await db.query(`
            SELECT e.* 
            FROM employee_j e 
            LEFT JOIN employee_presences p ON e.id = p.employee_id AND p.date = ?
            WHERE p.id IS NULL
            ORDER BY e.first_name, e.last_name
        `, [date]);
        return rows;
    } else {
        // Comportement original - tous les employés
        const [rows] = await db.query('SELECT * FROM employee_j ORDER BY e.first_name, e.last_name');
        return rows;
    }
};
exports.getById = async (id) => {
    const [rows] = await db.query('SELECT * FROM employee_j WHERE id = ?', [id]);
    return rows[0];
};

exports.update = async (id, data) => {
    

    // 1. Lire les données existantes
    const [rows] = await db.execute('SELECT * FROM employee_j WHERE id = ?', [id]);
    if (rows.length === 0) throw new Error('Employee not found');

    const existing = rows[0];

    // 2. Fusionner les données existantes avec les nouvelles
    const updated = {
        first_name: data.first_name ?? existing.first_name,
        last_name: data.last_name ?? existing.last_name,
        phone: data.phone ?? existing.phone,
        address: data.address ?? existing.address,
        price_per_day: data.price_per_day ?? existing.price_per_day,
        role: data.role ?? existing.role,
        days_worked: data.days_worked ?? existing.days_worked,
        half_days_worked: data.half_days_worked ?? existing.half_days_worked,
        absences: data.absences ?? existing.absences,
    };

    // 3. Exécuter la requête UPDATE
    const sql = `
        UPDATE employee_j SET 
            first_name = ?, 
            last_name = ?, 
            phone = ?, 
            address = ?, 
            price_per_day = ?, 
            role = ?, 
            days_worked = ?, 
            absences = ?
        WHERE id = ?
    `;

    const values = [
        updated.first_name,
        updated.last_name,
        updated.phone,
        updated.address,
        updated.price_per_day,
        updated.role,
        updated.days_worked,
        updated.absences,
        id
    ];

    await db.execute(sql, values);
};

exports.delete = async (id) => {
    const [result] = await db.execute('DELETE FROM employee_j WHERE id = ?', [id]);
    return result;
};
