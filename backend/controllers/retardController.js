const Retard = require('../models/retardModel');
const Employee = require('../models/employeeJModel'); // ton modèle existant
const db = require('../db');

// ➤ Créer un retard
exports.createRetard = async (req, res) => {
    try {
        const { employee_id, nom, prenom, date_retard } = req.body;

        const result = await Retard.create({
            employee_id,
            nom,
            prenom,
            date_retard
        });

        res.status(201).json({
            message: "Retard ajouté avec succès",
            id: result.insertId
        });
    } catch (err) {
        console.error("Erreur création retard :", err);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

// ➤ Récupérer tous les retards
exports.getAllRetards = async (req, res) => {
    try {
        const retards = await Retard.getAll();
        res.json(retards);
    } catch (err) {
        console.error("Erreur récupération retards :", err);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

// ➤ Récupérer un retard par ID
exports.getRetardById = async (req, res) => {
    try {
        const retard = await Retard.getById(req.params.id);

        if (!retard) {
            return res.status(404).json({ message: "Retard non trouvé" });
        }

        res.json(retard);
    } catch (err) {
        console.error("Erreur récupération retard :", err);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

// ➤ Supprimer un retard
exports.deleteRetard = async (req, res) => {
    try {
        const result = await Retard.delete(req.params.id);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Retard non trouvé" });
        }

        res.json({ message: "Retard supprimé avec succès" });
    } catch (err) {
        console.error("Erreur suppression retard :", err);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

// ➤ Générer automatiquement les retards
exports.createRetardsForUnpointedEmployees = async (req, res) => {
    try {
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];

        // ➤ Récupérer tous les employés
        const [employees] = await db.query(`
            SELECT id, first_name, last_name, created_at
            FROM employee_j
        `);

        let createdCount = 0;

        for (let emp of employees) {
            // Normaliser la date de création
            let empCreated = new Date(emp.created_at);
            let empCreatedStr = empCreated.toISOString().split('T')[0];
            empCreated = new Date(empCreatedStr);

            // Calculer la date limite (max entre created_at et today - 45j)
            const limitDate = new Date(today);
            limitDate.setDate(limitDate.getDate() - 45);

            let startDate = empCreated > limitDate ? empCreated : limitDate;

            // ⚡ Fin = hier (today - 1)
            let endDate = new Date(today);
            endDate.setDate(endDate.getDate() - 1);

            // Boucle sur l'intervalle choisi
            for (
                let d = new Date(startDate);
                d <= endDate;
                d.setDate(d.getDate() + 1)
            ) {
                const dateStr = d.toISOString().split('T')[0];

                // Vérifier s’il y a une présence ce jour-là
                const [presence] = await db.query(
                    `SELECT id FROM employee_presences WHERE employee_id = ? AND date = ?`,
                    [emp.id, dateStr]
                );

                if (presence.length === 0) {
                    // Vérifier si déjà marqué en retard
                    const exists = await Retard.existsForEmployeeAndDate(emp.id, dateStr);
                    if (!exists) {
                        await Retard.create({
                            employee_id: emp.id,
                            nom: emp.last_name,
                            prenom: emp.first_name,
                            date_retard: dateStr
                        });
                        createdCount++;
                    }
                }
            }
        }

        res.json({
            message: `Vérification terminée : ${createdCount} retard(s) ajouté(s).`
        });
    } catch (err) {
        console.error("Erreur auto retards :", err);
        res.status(500).json({ message: "Erreur serveur" });
    }
};

