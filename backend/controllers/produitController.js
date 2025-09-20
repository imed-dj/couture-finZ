const produitModel = require('../models/produitModel');

exports.getAllProduits = async (req, res) => {
    try {
        const produits = await produitModel.getAllProduits();
        res.json(produits);
    } catch (err) {
        res.status(500).json({ error: 'Failed to get produits' });
    }
};

exports.getProduit = async (req, res) => {
    try {
        const produit = await produitModel.getProduitById(req.params.id);
        if (!produit) return res.status(404).json({ error: 'Produit not found' });
        res.json(produit);
    } catch (err) {
        res.status(500).json({ error: 'Error retrieving produit' });
    }
};

exports.createProduit = async (req, res) => {
    try {
        const { nom, rouleaux_par_balle } = req.body;

        console.log('Creating produit with:', req.body); // 👈 Add this

        const id = await produitModel.createProduit({ nom, rouleaux_par_balle });
        res.status(201).json({ id, nom, rouleaux_par_balle });
    } catch (err) {
        console.error('CREATE PRODUIT ERROR:', err); // 👈 Show actual DB error
        res.status(500).json({ error: 'Failed to create produit' });
    }
};


exports.updateProduit = async (req, res) => {
    try {
        const updated = await produitModel.updateProduit(req.params.id, req.body);
        if (!updated) return res.status(404).json({ error: 'Produit not found' });
        res.json({ message: 'Produit updated' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update produit' });
    }
};

exports.deleteProduit = async (req, res) => {
    try {
        const deleted = await produitModel.deleteProduit(req.params.id);

        if (!deleted) {
            return res.status(404).json({ error: 'Produit non trouvé' });
        }

        res.json({ message: 'Produit supprimé avec succès' });

    } catch (err) {
        if (err.code === 'PRODUCT_IN_STOCK') {
            return res.status(400).json({ error: err.message });
        }

        console.error(err);
        res.status(500).json({ error: 'Erreur lors de la suppression du produit' });
    }
};

