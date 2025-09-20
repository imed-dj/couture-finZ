import axios from 'axios';

// Configuration de l'API
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Configuration globale d'axios
const apiClient = axios.create({
    baseURL: API_BASE,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    }
});

// Intercepteur pour les réponses d'erreur
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('Erreur API:', error);

        if (error.code === 'ECONNABORTED') {
            throw new Error('Timeout de la requête');
        }

        if (!error.response) {
            throw new Error('Erreur de connexion au serveur');
        }

        const { status, data } = error.response;

        switch (status) {
            case 400:
                throw new Error(data.message || 'Données invalides');
            case 404:
                throw new Error('Ressource non trouvée');
            case 500:
                throw new Error('Erreur serveur interne');
            default:
                throw new Error(data.message || 'Erreur inconnue');
        }
    }
);

// Validation du type d'employé
const validateEmployeeType = (type) => {
    if (!['j', 'y', 'h'].includes(type)) {
        throw new Error('Type d\'employé invalide. Utilisez "j" pour journalier, "y" pour permanent ou "h" pour à domicile.');
    }
};

// Validation des données d'employé
const validateEmployeeData = (data, isUpdate = false) => {
    const errors = [];

    if (!isUpdate || data.first_name !== undefined) {
        if (!data.first_name || !data.first_name.trim()) {
            errors.push('Le prénom est requis');
        }
    }

    if (!isUpdate || data.last_name !== undefined) {
        if (!data.last_name || !data.last_name.trim()) {
            errors.push('Le nom est requis');
        }
    }

    if (!isUpdate || data.role !== undefined) {
        if (!data.role || !data.role.trim()) {
            errors.push('Le poste est requis');
        }
    }

    if (data.phone && !/^[0-9+\-\s()]+$/.test(data.phone)) {
        errors.push('Format de téléphone invalide');
    }

    if (data.price_per_day !== undefined && data.price_per_day !== null && data.price_per_day !== '') {
        if (isNaN(data.price_per_day) || data.price_per_day < 0) {
            errors.push('Le tarif journalier doit être un nombre positif');
        }
    }

    if (errors.length > 0) {
        throw new Error(errors.join(', '));
    }
};

// Services API
export const employeeService = {
    // Récupérer tous les employés d'un type
    async fetchEmployees(type) {
        validateEmployeeType(type);

        try {
            const response = await apiClient.get(`/employee-${type}`);
            return {
                data: response.data || [],
                total: response.data?.length || 0
            };
        } catch (error) {
            console.error(`Erreur lors de la récupération des employés ${type}:`, error);
            throw error;
        }
    },

    // Ajouter un nouvel employé
    async addEmployee(type, data) {
        validateEmployeeType(type);
        validateEmployeeData(data);

        try {
            // Nettoyer les données
            const cleanData = {
                first_name: data.first_name.trim(),
                last_name: data.last_name.trim(),
                phone: data.phone?.trim() || '',
                address: data.address?.trim() || '',
                role: data.role.trim(),
                ...(type === 'j' && data.price_per_day && {
                    price_per_day: parseFloat(data.price_per_day)
                })
            };

            const response = await apiClient.post(`/employee-${type}`, cleanData);
            return response;
        } catch (error) {
            console.error(`Erreur lors de l'ajout de l'employé ${type}:`, error);
            throw error;
        }
    },

    // Mettre à jour un employé
    async updateEmployee(type, id, data) {
        validateEmployeeType(type);

        if (!id) {
            throw new Error('ID de l\'employé requis pour la mise à jour');
        }

        validateEmployeeData(data, true);

        try {
            // Nettoyer les données pour la mise à jour
            const cleanData = {};

            if (data.first_name !== undefined) cleanData.first_name = data.first_name.trim();
            if (data.last_name !== undefined) cleanData.last_name = data.last_name.trim();
            if (data.phone !== undefined) cleanData.phone = data.phone?.trim() || '';
            if (data.address !== undefined) cleanData.address = data.address?.trim() || '';
            if (data.role !== undefined) cleanData.role = data.role.trim();

            if (type === 'j' && data.price_per_day !== undefined) {
                cleanData.price_per_day = data.price_per_day ? parseFloat(data.price_per_day) : 0;
            }

            const response = await apiClient.put(`/employee-${type}/${id}`, cleanData);
            return response;
        } catch (error) {
            console.error(`Erreur lors de la mise à jour de l'employé ${type}:`, error);
            throw error;
        }
    },

    // Supprimer un employé
    async deleteEmployee(type, id) {
        validateEmployeeType(type);

        if (!id) {
            throw new Error('ID de l\'employé requis pour la suppression');
        }

        try {
            const response = await apiClient.delete(`/employee-${type}/${id}`);
            return response;
        } catch (error) {
            console.error(`Erreur lors de la suppression de l'employé ${type}:`, error);
            throw error;
        }
    },

    // Rechercher des employés
    async searchEmployees(type, query) {
        validateEmployeeType(type);

        try {
            const response = await apiClient.get(`/employee-${type}/search`, {
                params: { q: query }
            });
            return response;
        } catch (error) {
            console.error(`Erreur lors de la recherche d'employés ${type}:`, error);
            throw error;
        }
    },

    // Obtenir les statistiques des employés
    async getEmployeeStats(type) {
        validateEmployeeType(type);

        try {
            const response = await apiClient.get(`/employee-${type}/stats`);
            return response;
        } catch (error) {
            console.error(`Erreur lors de la récupération des statistiques ${type}:`, error);
            throw error;
        }
    }
};

// Exports pour la compatibilité avec l'ancien service
export const fetchEmployees = employeeService.fetchEmployees;
export const addEmployee = employeeService.addEmployee;
export const updateEmployee = employeeService.updateEmployee;
export const deleteEmployee = employeeService.deleteEmployee;

export default employeeService;