const db = require("../db");

exports.create = async (data) => {
    const {
        first_name,
        last_name,
        phone,
        address,
        role
    } = data;

    

    const sql = `
        INSERT INTO employee_h
            (first_name, last_name, phone, address, role)
        VALUES (?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(sql, [
        first_name,
        last_name,
        phone,
        address,
        role
    ]);

    return result;
};

exports.getAll = async () => {
    
    const [rows] = await db.query('SELECT * FROM employee_h');
    return rows;
};

exports.getById = async (id) => {
    
    const [rows] = await db.query('SELECT * FROM employee_h WHERE id = ?', [id]);
    return rows[0];
};

exports.update = async (id, data) => {
    

    const [rows] = await db.execute('SELECT * FROM employee_h WHERE id = ?', [id]);
    if (rows.length === 0) throw new Error('Employee not found');

    const existing = rows[0];

    const updated = {
        first_name: data.first_name ?? existing.first_name,
        last_name: data.last_name ?? existing.last_name,
        phone: data.phone ?? existing.phone,
        address: data.address ?? existing.address,
        role: data.role ?? existing.role
    };

    const sql = `
        UPDATE employee_h SET
                              first_name = ?,
                              last_name = ?,
                              phone = ?,
                              address = ?,
                              role = ?
        WHERE id = ?
    `;

    const values = [
        updated.first_name,
        updated.last_name,
        updated.phone,
        updated.address,
        updated.role,
        id
    ];

    await db.execute(sql, values);
};

exports.delete = async (id) => {
    
    const [result] = await db.execute('DELETE FROM employee_h WHERE id = ?', [id]);
    return result;
};
