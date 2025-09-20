const fsalaModel = require('../models/fsalaModel');

exports.getAllFsala = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT *
            FROM fsala
        `);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


exports.getFsalaEnCours = async (req, res) => {
    try {
        const data = await fsalaModel.getFsalaByStatus('en cours');
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.createFsala = async (req, res) => {
    try {
        const fsalaData = {
            ...req.body,
            date: new Date(),
            quantite_par_taille_utilisee: req.body.quantite_par_taille_utilisee === '' ? 0 : parseInt(req.body.quantite_par_taille_utilisee),
        };

        const result = await fsalaModel.createFsala(fsalaData);
        res.status(201).json(result);
    } catch (error) {
        console.error('Error creating fsala:', error);
        res.status(500).json({ error: error.message });
    }
};


exports.updateFsala = async (req, res) => {
    try {
        await fsalaModel.updateFsala(req.params.id, req.body);
        res.json({ message: 'Fsala mis à jour avec succès' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteFsala = async (req, res) => {
    try {
        await fsalaModel.deleteFsala(req.params.id);
        res.json({ message: 'Fsala supprimé avec succès' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};


