import React, { useState, useEffect } from 'react';
import { FiX, FiUser, FiPhone, FiMapPin, FiBriefcase, FiDollarSign, FiSave } from 'react-icons/fi';

const InputField = ({ name, label, icon: Icon, type = "text", required = false, value, onChange, error, ...props }) => (
    <div className="relative">
        <input
            name={name}
            value={value}
            onChange={onChange}
            type={type}
            required={required}
            placeholder=" "
            className={`w-full px-4 py-3 pr-12 border rounded-lg focus:outline-none focus:ring-2 transition ${
                error
                    ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-200 focus:ring-blue-500 focus:border-transparent'
            }`}
            {...props}
        />
        <label className={`absolute left-4 px-1 text-sm transition-all duration-200 pointer-events-none bg-white ${
            value || document.activeElement?.name === name
                ? '-top-2 text-xs text-blue-600'
                : 'top-3 text-gray-500'
        }`}>
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        {Icon && (
            <div className="absolute right-3 top-3.5 text-blue-500">
                <Icon className="h-5 w-5" />
            </div>
        )}
        {error && (
            <p className="mt-1 text-xs text-red-600">{error}</p>
        )}
    </div>
);
function EmployeeForm({ employee, onCancel, onSave, isJ }) {
    const [form, setForm] = useState({
        first_name: '',
        last_name: '',
        phone: '',
        address: '',
        role: '',
        price_per_day: ''
    });


    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (employee) {
            setForm(prev => ({ ...prev, ...employee }));
        }
    }, [employee]);

    const validateForm = () => {
        const newErrors = {};

        if (!form.first_name.trim()) newErrors.first_name = 'Le prénom est requis';
        if (!form.last_name.trim()) newErrors.last_name = 'Le nom est requis';
        if (!form.role.trim()) newErrors.role = 'Le poste est requis';

        if (form.phone && !/^[0-9+\-\s()]+$/.test(form.phone)) {
            newErrors.phone = 'Format de téléphone invalide';
        }

        if (isJ && form.price_per_day && (isNaN(form.price_per_day) || form.price_per_day <= 0)) {
            newErrors.price_per_day = 'Le tarif doit être un nombre positif';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));

        // Supprimer l'erreur pour ce champ s'il existe
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsSubmitting(true);

        try {
            // Nettoyer les données avant l'envoi
            const cleanData = {
                ...form,
                first_name: form.first_name.trim(),
                last_name: form.last_name.trim(),
                phone: form.phone.trim(),
                address: form.address.trim(),
                role: form.role.trim(),
                price_per_day: isJ ? parseFloat(form.price_per_day) || 0 : undefined
            };

            await onSave(cleanData);

            // Rafraîchir la page après la soumission réussie
            window.location.reload();
        } catch (error) {
            console.error('Erreur lors de la sauvegarde:', error);
        } finally {
            setIsSubmitting(false);
        }
    };


    return (

        <div className="max-h-screen overflow-y-auto">

            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 z-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 h-10 w-10 rounded-lg flex items-center justify-center">
                            <FiUser className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">
                                {employee ? "Modifier l'employé" : `Ajouter un employé ${isJ ? 'journalier' : 'permanent'}`}
                            </h2>
                            <p className="text-sm text-gray-600">
                                {employee ? "Mettez à jour les informations" : "Remplissez les informations requises"}
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onCancel}
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <FiX className="h-6 w-6" />
                    </button>
                </div>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Informations personnelles */}
                <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-800 border-b border-gray-200 pb-2">
                        Informations personnelles
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputField
                            name="first_name"
                            label="Prénom"
                            icon={FiUser}
                            required
                            value={form.first_name}
                            onChange={handleChange}
                            error={errors.first_name}
                        />
                        <InputField
                            name="last_name"
                            label="Nom"
                            required
                            value={form.last_name}
                            onChange={handleChange}
                            error={errors.last_name}
                        />
                        <InputField
                            name="phone"
                            label="Téléphone"
                            icon={FiPhone}
                            value={form.phone}
                            onChange={handleChange}
                            error={errors.phone}
                        />
                        <InputField
                            name="address"
                            label="Adresse"
                            icon={FiMapPin}
                            value={form.address}
                            onChange={handleChange}
                            error={errors.address}
                        />
                    </div>
                </div>

                {/* Informations professionnelles */}
                <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-800 border-b border-gray-200 pb-2">
                        Informations professionnelles
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <InputField
                            name="role"
                            label="Poste"
                            icon={FiBriefcase}
                            required
                            value={form.role}
                            onChange={handleChange}
                            error={errors.role}
                        />
                        {isJ && (
                            <InputField
                                name="price_per_day"
                                label="Tarif journalier (€)"
                                icon={FiDollarSign}
                                type="number"
                                min="0"
                                step="0.01"
                                value={form.price_per_day}
                                onChange={handleChange}
                                error={errors.price_per_day}
                            />
                        )}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-3 rounded-lg font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition duration-200 flex items-center justify-center"
                        disabled={isSubmitting}
                    >
                        <FiX className="h-4 w-4 mr-2"/>
                        Annuler
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-3 rounded-lg font-medium bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700 transition duration-200 flex items-center justify-center shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        ) : (
                            <FiSave className="h-4 w-4 mr-2"/>
                        )}
                        {isSubmitting ? 'Enregistrement...' : (employee ? "Mettre à jour" : "Ajouter l'employé")}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default EmployeeForm;