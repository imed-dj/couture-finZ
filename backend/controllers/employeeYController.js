const employeeYModel = require('../models/employeeYModel');

exports.getAll = async (req, res) => {
    try {
        const results = await employeeYModel.getAll();
        res.json(results);
    } catch (error) {
        console.error('Error fetching employees Y:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getById = async (req, res) => {
    try {
        const id = req.params.id;
        const result = await employeeYModel.getById(id);
        if (!result) {
            return res.status(404).json({ success: false, message: 'Employee not found' });
        }
        res.json(result);
    } catch (error) {
        console.error('Error fetching employee Y by ID:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.create = async (req, res) => {
    try {
        const data = req.body;
        const result = await employeeYModel.create(data);
        res.status(201).json({ success: true, id: result.insertId });
    } catch (error) {
        console.error('Error creating employee Y:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.update = async (req, res) => {
    try {
        const id = req.params.id;
        const data = req.body;
        await employeeYModel.update(id, data);
        res.json({ success: true, message: 'Employee updated successfully' });
    } catch (error) {
        console.error('Error updating employee Y:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.delete = async (req, res) => {
    try {
        const id = req.params.id;
        await employeeYModel.delete(id);
        res.json({ success: true, message: 'Employee deleted successfully' });
    } catch (error) {
        console.error('Error deleting employee Y:', error);
        res.status(500).json({ success: false, error: error.message });
    }
};
