const PresenceModel = require('../models/employeePresenceModel');

exports.addPresence = async (req, res) => {
    try {
        const data = req.body;
        const result = await PresenceModel.addPresence(data);
        res.json({ success: true, insertId: result.insertId });
    } catch (err) {
        console.error('Error adding presence:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getPresencesByDate = async (req, res) => {
    try {
        const { date } = req.query;
        if (!date) {
            return res.status(400).json({ error: 'Date manquante' });
        }

        const data = await PresenceModel.getPresencesByDate(date);
        res.json(data);
    } catch (err) {
        console.error('Erreur getPresencesByDate :', err);
        res.status(500).json({ error: 'Erreur serveur' });
    }
};

exports.getByEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const presences = await PresenceModel.getPresencesByEmployee(id);
        res.json({ success: true, presences });
    } catch (err) {
        console.error('Error fetching presences:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getSummary = async (req, res) => {
    try {
        const { id } = req.params;
        const summary = await PresenceModel.getPresenceSummary(id);
        res.json({ success: true, summary });
    } catch (err) {
        console.error('Error fetching summary:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};

// getAllPresences corrigé
exports.getAllPresences = async (req, res) => {
    try {
        const presences = await PresenceModel.getAllPresences();

        const pad = (n) => String(n).padStart(2, '0');

        const normalizeDateNoTZ = (value) => {
            if (!value) return null;

            // Si c'est un objet Date (renvoyé par le driver)
            if (value instanceof Date && !isNaN(value.getTime())) {
                const y = value.getFullYear();           // date locale du serveur
                const m = pad(value.getMonth() + 1);
                const d = pad(value.getDate());
                return `${y}-${m}-${d}`;
            }

            // Si c'est une chaîne ISO 'YYYY-MM-DDTHH:MM:SSZ' ou 'YYYY-MM-DDTHH:MM:SS'
            if (typeof value === 'string' && value.includes('T')) {
                return value.split('T')[0];
            }

            // Si c'est une chaîne 'YYYY-MM-DD HH:MM:SS' ou similaire
            if (typeof value === 'string') {
                const m = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
                if (m) return `${m[1]}-${m[2]}-${m[3]}`;
            }

            // Fallback : parser et prendre la date locale (getFullYear/etc.)
            const parsed = new Date(value);
            if (!isNaN(parsed.getTime())) {
                const y = parsed.getFullYear();
                const mo = pad(parsed.getMonth() + 1);
                const day = pad(parsed.getDate());
                return `${y}-${mo}-${day}`;
            }

            return null;
        };

        const mapped = presences.map(p => ({
            ...p,
            date: normalizeDateNoTZ(p.date)
        }));

        res.json({ success: true, presences: mapped });
    } catch (err) {
        console.error('Error fetching all presences:', err);
        res.status(500).json({ success: false, error: err.message });
    }
};
