const achatModel = require('../models/achatModel');

exports.getAchats = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const offset = (page - 1) * 50;

        const etat = req.query.etat || null;
        const search = req.query.search || null;

        const achats = await achatModel.getAllAchats({
            offset,
            etat_paiement: etat,
            search
        });

        res.json({
            page,
            per_page: 50,
            results: achats
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch achats' });
    }
};



exports.getAchatById = async (req, res) => {
    try {
        const id = req.params.id;
        const achat = await achatModel.getAchatById(id);
        if (!achat.achat) {
            return res.status(404).json({ error: 'Achat not found' });
        }
        res.json(achat);
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch achat' });
    }
};




exports.createAchat = async (req, res) => {
    try {
        const { achat, items } = req.body;

        if (!achat) return res.status(400).json({ error: 'Champ "achat" manquant' });
        if (!items || items.length === 0) return res.status(400).json({ error: 'Au moins un item est requis' });

        const { date_achat, etat_paiement, montant_paye, adresse_fournisseur, prix_total } = achat;

        if (!date_achat || !adresse_fournisseur) {
            return res.status(400).json({ error: 'Date et adresse fournisseur requises' });
        }

        const achatId = await achatModel.createAchat({
            date_achat,
            etat_paiement,
            montant_paye,
            adresse_fournisseur,
            prix_total
        });

        for (const item of items) {
            await achatModel.addAchatItem({
                achat_id: achatId,
                produit_id: item.produit_id,
                type: item.type,
                quantite_rouleau: item.quantite_rouleau || 0,
                quantite_balle: item.quantite_balle || 0,
                prix_rouleau: item.prix_rouleau || 0,
                prix_balle: item.prix_balle || 0
            });
        }

        return res.status(201).json({
            success: true,
            message: 'Achat créé avec succès',
            achatId
        });

    } catch (error) {
        console.error('Error creating purchase:', error.message);
        return res.status(500).json({ error: 'Erreur lors de la création de l\'achat' });
    }
};

exports.updateAchat = async (req, res) => {
    try {
        const id = req.params.id;
        const { achat, items } = req.body; // ça ne sera plus undefined


        if (!achat) {
            return res.status(400).json({ error: "Le champ 'achat' est requis dans le corps de la requête." });
        }

        const { date_achat, etat_paiement, montant_paye, adresse_fournisseur ,   prix_total } = achat;

        // Vérifie si l'achat existe
        const existing = await achatModel.getAchatById(id);
        if (!existing.achat) {
            return res.status(404).json({ error: 'Achat non trouvé' });
        }

        // 1. Met à jour l'achat principal
        await achatModel.updateAchat(id, {
            date_achat,
            etat_paiement,
            montant_paye,
            adresse_fournisseur,
            prix_total // Add this

        });

        // 2. Supprime les anciens items
        await achatModel.deleteAchatItems(id);

        // 3. Ajoute les nouveaux items
        for (const item of items) {
            await achatModel.addAchatItem({ ...item, achat_id: id });
        }

        res.json({ message: 'Achat et items mis à jour' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'achat' });
    }
};
