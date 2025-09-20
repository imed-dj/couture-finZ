const Matla = require('../models/matlaModel');

exports.getAllMatla = async (req, res) => {
    try {
        const matlas = await Matla.getAllMatla();
        res.status(200).json(matlas);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getMatlaById = async (req, res) => {
    try {
        const { id } = req.params;
        const matla = await Matla.getMatlaById(id);
        if (!matla) {
            return res.status(404).json({ error: 'Matla not found' });
        }
        res.status(200).json(matla);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Ajoutez cette nouvelle fonction
exports.getMatlaEnCours = async (req, res) => {
    try {
        console.log("📡 Appel de getMatlaEnCours"); // Debug
        const data = await Matla.getMatlaByStatus('en cours');
        console.log("📦 Données retournées par la DB:", data); // Debug
        res.status(200).json(data);
    } catch (err) {
        console.error("💥 Erreur dans getMatlaEnCours:", err); // Debug
        res.status(500).json({ error: err.message });
    }
};
exports.createMatla = async (req, res) => {
    try {
        const {
            nom_matla,
            type_tissu,
            prix_metre,
            quantite_rouleaux,
            quantite_bale,
            quantite_metre,
            matla,
            produit_id, // 👈 ici tu récupères depuis le corps de la requête
            statut
        } = req.body;

        const result = await Matla.createMatla({
            nom_matla,
            type_tissu,
            prix_metre,
            quantite_rouleaux,
            quantite_bale,
            quantite_metre,
            matla,
            produit_id, // 👈 ici tu le transmets aussi
            statut
        });

        res.status(201).json({ success: true, id: result.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateMatla = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            nom_matla,
            type_tissu,
            prix_metre,
            quantite_rouleaux,
            quantite_bale,
            quantite_metre,
            matla,
            statut
        } = req.body;

        await Matla.updateMatla(id, {
            nom_matla,
            type_tissu,
            prix_metre,
            quantite_rouleaux,
            quantite_bale,
            quantite_metre,
            matla,
            statut
        });

        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteMatla = async (req, res) => {
    try {
        const { id } = req.params;
        await Matla.deleteMatla(id);
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
