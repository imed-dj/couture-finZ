const employeeJModel = require('../models/employeeJModel');


exports.getAll = async (req, res) => {
    try {
        const { date } = req.query;

        let query;
        let params = [];

        if (date) {
            query = `
                SELECT e.* 
                FROM employee_j e 
                LEFT JOIN employee_presences p ON e.id = p.employee_id AND p.date = ?
                WHERE p.id IS NULL
                ORDER BY e.first_name, e.last_name
            `;
            params = [date];
        } else {
            query = 'SELECT * FROM employee_j ORDER BY first_name, last_name';
        }

        const [rows] = await db.query(query, params);
        res.json(rows);

    } catch (error) {
        console.error('Erreur:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
};

exports.getById = async (req, res) => {
    try {
        const id = req.params.id;
        const employee = await employeeJModel.getById(id);
        if (!employee) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }
        res.json(employee);
    } catch (error) {
        console.error('Error fetching employee:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        const data = req.body;
        const result = await employeeJModel.create(data);
        res.status(201).json({ success: true, id: result.insertId });
    } catch (error) {
        console.error('Error creating employee:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        const id = req.params.id;
        const data = req.body;
        await employeeJModel.update(id, data);
        res.json({ success: true, message: 'Employee updated successfully' });
    } catch (error) {
        console.error('Error updating employee:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};


exports.delete = async (req, res) => {
    try {
        const id = req.params.id;
        await employeeJModel.delete(id);
        res.json({ message: 'Deleted successfully' });
    } catch (error) {
        console.error('Error deleting employee:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};
