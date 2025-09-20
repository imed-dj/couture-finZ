import React, { useState, useEffect } from 'react';
import ProductForm from './ProductForm';
import { GiClothes } from "react-icons/gi";
import {
    FaPlus,
    FaSearch,
    FaTimes,
    FaCheck,
    FaExclamationTriangle,
    FaTrash,
    FaEdit
} from "react-icons/fa";
import Swal from 'sweetalert2';

export default function AchatForm({ produits, initialData, onSubmit, onClose, onCreateProduct }) {
    const [form, setForm] = useState({
        date_achat: new Date().toISOString().split('T')[0],
        etat_paiement: 'non payé',
        montant_paye: 0,
        adresse_fournisseur: '',
        prix_total: 0,
        remise: 0,
        prix_apres_remise: 0,
        items: [],
    });

    const [productSearch, setProductSearch] = useState('');
    const [showProductForm, setShowProductForm] = useState(false);
    const [filteredProducts, setFilteredProducts] = useState(produits);
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Initialize form
    useEffect(() => {
        if (initialData) {
            setForm(initialData);
        }
    }, [initialData]);

    // Update filtered products
    useEffect(() => {
        const filtered = productSearch
            ? produits.filter(p => p.nom.toLowerCase().includes(productSearch.toLowerCase()))
            : produits;
        setFilteredProducts(filtered);
    }, [productSearch, produits]);

    // Calculate item total
    const calculateItemTotal = (item) => {
        return (item.quantite_rouleau * (item.prix_rouleau || 0)) +
            (item.quantite_balle * (item.prix_balle || 0));
    };

    // Calculate total for all items with remise
// Update the calculateTotal function to handle fixed amount discount correctly
    const calculateTotal = (items, remise = 0) => {
        const subtotal = items.reduce((total, item) => total + calculateItemTotal(item), 0);

        // Apply fixed amount discount
        const discountAmount = remise;
        const total = Math.max(0, subtotal - discountAmount); // Ensure total doesn't go negative

        return {
            subtotal,
            discountAmount,
            total
        };
    };

// Update the useEffect that calculates totals
    useEffect(() => {
        const { subtotal, discountAmount, total } = calculateTotal(form.items, form.remise);
        setForm(prev => ({
            ...prev,
            prix_total: subtotal,
            prix_apres_remise: total,
            montant_paye: prev.etat_paiement === 'payé' ? total :
                prev.etat_paiement === 'non payé' ? 0 :
                    Math.min(prev.montant_paye, total) // Ensure payment doesn't exceed total
        }));
    }, [form.items, form.etat_paiement, form.remise]);

// Update the handleSubmit function to send the correct values to the API
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);
        try {
            // Calculate final values before submission
            const { total } = calculateTotal(form.items, form.remise);

            const payload = {
                ...form,
                prix_total: total, // This is the price AFTER discount
                prix_apres_remise: total, // Same as prix_total in this case
                montant_paye: form.montant_paye,
                adresse_fournisseur: form.adresse_fournisseur,
                date_achat: form.date_achat,
                etat_paiement: form.etat_paiement
            };

            await onSubmit(payload);
            Swal.fire({
                icon: 'success',
                title: 'Succès!',
                text: initialData?.id ? 'Achat mis à jour avec succès' : 'Nouvel achat enregistré',
                confirmButtonColor: '#4f46e5',
            }).then(() => {
                onClose();
            });
        } catch (error) {
            console.error('Error submitting form:', error);
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: "Une erreur s'est produite lors de l'enregistrement",
                confirmButtonColor: '#4f46e5',
            });
        } finally {
            setIsSubmitting(false);
        }
    };
// Update the handleRemiseChange function to ensure proper discount application
    const handleRemiseChange = (value) => {
        const remiseValue = Math.max(0, parseFloat(value) || 0);
        setForm(prev => {
            const { subtotal, total } = calculateTotal(prev.items, remiseValue);
            return {
                ...prev,
                remise: remiseValue,
                prix_total: subtotal,
                prix_apres_remise: total,
                montant_paye: prev.etat_paiement === 'payé' ? total :
                    prev.etat_paiement === 'non payé' ? 0 :
                        Math.min(prev.montant_paye, total)
            };
        });
    };
    const handleCreateProduct = async (productData) => {
        try {
            await onCreateProduct(productData);
            setShowProductForm(false);
            Swal.fire({
                icon: 'success',
                title: 'Succès!',
                text: 'Le nouveau tissu a été ajouté avec succès',
                confirmButtonColor: '#4f46e5',
            });
        } catch (error) {
            console.error('Error creating product:', error);
            Swal.fire({
                icon: 'error',
                title: 'Erreur',
                text: "Une erreur s'est produite lors de l'ajout du tissu",
                confirmButtonColor: '#4f46e5',
            });
        }
    };




    const handleItemChange = (index, field, value) => {
        const updatedItems = [...form.items];
        updatedItems[index] = {
            ...updatedItems[index],
            [field]: field.includes('prix') || field.includes('quantite') ?
                (parseFloat(value) || 0) : value
        };

        setForm(prev => ({
            ...prev,
            items: updatedItems
        }));

        if (errors[`item_${index}`]) {
            setErrors(prev => ({...prev, [`item_${index}`]: null}));
        }
    };

    const addItem = () => {
        setForm(prev => ({
            ...prev,
            items: [...prev.items, {
                produit_id: '',
                type: '',
                quantite_rouleau: 0,
                quantite_balle: 0,
                prix_rouleau: 0,
                prix_balle: 0,
            }]
        }));
    };

    const removeItem = (index) => {
        Swal.fire({
            title: 'Confirmer la suppression',
            text: "Êtes-vous sûr de vouloir supprimer cet article?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#4f46e5',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler'
        }).then((result) => {
            if (result.isConfirmed) {
                const updatedItems = form.items.filter((_, i) => i !== index);
                setForm(prev => ({ ...prev, items: updatedItems }));
                Swal.fire(
                    'Supprimé!',
                    "L'article a été supprimé.",
                    'success'
                );
            }
        });
    };

    const validateForm = () => {
        const newErrors = {};

        if (!form.date_achat) {
            newErrors.date_achat = "La date d'achat est requise";
        }
        if (!form.adresse_fournisseur) {
            newErrors.adresse_fournisseur = "L'adresse du fournisseur est requise";
        }
        if (form.items.length === 0) {
            newErrors.items = "Veuillez ajouter au moins un produit";
        }

        form.items.forEach((item, index) => {
            if (!item.produit_id) {
                newErrors[`item_${index}`] = "Veuillez sélectionner un produit";
            }
            if (item.quantite_rouleau <= 0 && item.quantite_balle <= 0) {
                newErrors[`item_${index}`] = "Veuillez spécifier une quantité";
            }
        });

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };



    const handlePaymentStatusChange = (value) => {
        setForm(prev => ({
            ...prev,
            etat_paiement: value,
            montant_paye: value === 'payé' ? prev.prix_apres_remise :
                value === 'non payé' ? 0 : prev.montant_paye
        }));
    };

    const handlePaymentAmountChange = (value) => {
        const amount = parseFloat(value) || 0;
        setForm(prev => ({
            ...prev,
            montant_paye: amount,
            etat_paiement: amount === 0 ? 'non payé' :
                amount >= prev.prix_apres_remise ? 'payé' : 'versé partiellement'
        }));
    };

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center p-5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
                    <h2 className="text-xl font-bold flex items-center">
                        <GiClothes className="mr-3 text-2xl" />
                        {initialData?.id ? 'Modifier Achat' : 'Nouvel Achat'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-1 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
                    >
                        <FaTimes className="text-xl" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6 space-y-6">
                    {/* Basic Information */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-700">
                                Date d'Achat <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                value={form.date_achat}
                                onChange={(e) => setForm({...form, date_achat: e.target.value})}
                                className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.date_achat ? 'border-red-500' : 'border-gray-300'}`}
                                required
                            />
                            {errors.date_achat && <p className="text-red-500 text-xs mt-1">{errors.date_achat}</p>}
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-700">
                                État du Paiement
                            </label>
                            <select
                                value={form.etat_paiement}
                                onChange={(e) => handlePaymentStatusChange(e.target.value)}
                                className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="non payé">Non Payé</option>
                                <option value="versé partiellement">Versement Partiel</option>
                                <option value="payé">Payé Intégralement</option>
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="block text-sm font-medium text-gray-700">
                                Fournisseur <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={form.adresse_fournisseur}
                                onChange={(e) => setForm({...form, adresse_fournisseur: e.target.value})}
                                className={`w-full p-2.5 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.adresse_fournisseur ? 'border-red-500' : 'border-gray-300'}`}
                                placeholder="Nom/Adresse du fournisseur"
                                required
                            />
                            {errors.adresse_fournisseur && <p className="text-red-500 text-xs mt-1">{errors.adresse_fournisseur}</p>}
                        </div>
                    </div>

                    {/* Payment Information */}
                    {/* Payment Information */}
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200">
                        <h3 className="text-sm font-semibold text-gray-700 mb-4">Informations de Paiement</h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-500">
                                    Sous-total
                                </label>
                                <div className="p-2.5 border border-gray-300 rounded-lg bg-white font-medium">
                                    {form.prix_total.toLocaleString('fr-DZ', {minimumFractionDigits: 2})} DA
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-500">
                                    Remise (DA)
                                </label>
                                <input
                                    type="number"
                                    value={form.remise}
                                    onChange={(e) => handleRemiseChange(e.target.value)}
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    min="0"
                                    step="1"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-500">
                                    Total après Remise
                                </label>
                                <div className="p-2.5 border border-gray-300 rounded-lg bg-white font-medium">
                                    {form.prix_apres_remise.toLocaleString('fr-DZ', {minimumFractionDigits: 2})} DA
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="block text-xs font-medium text-gray-500">
                                    Montant Payé
                                </label>
                                <input
                                    type="number"
                                    value={form.montant_paye}
                                    onChange={(e) => handlePaymentAmountChange(e.target.value)}
                                    className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    min="0"
                                    step="1"
                                    max={form.prix_apres_remise}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Products Section */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-sm font-semibold text-gray-700">
                                Articles ({form.items.length})
                            </h3>
                            <div className="flex gap-3">
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FaSearch className="text-gray-400" />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Rechercher un tissu..."
                                        value={productSearch}
                                        onChange={(e) => setProductSearch(e.target.value)}
                                        className="pl-10 w-56 p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowProductForm(true)}
                                    className="flex items-center px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                                >
                                    <FaPlus className="mr-2" />
                                    Nouveau Tissu
                                </button>
                            </div>
                        </div>

                        {errors.items && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-500 text-sm flex items-start">
                                <FaExclamationTriangle className="mt-0.5 mr-2 flex-shrink-0" />
                                <span>{errors.items}</span>
                            </div>
                        )}

                        {/* Product Items Table */}
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produit</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qté Rouleau</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix Rouleau</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Qté Balle</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix Balle</th>
                                    <th scope="col" className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                    <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                {form.items.map((item, index) => (
                                    <tr key={index} className={errors[`item_${index}`] ? "bg-red-50" : "hover:bg-gray-50"}>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <select
                                                value={item.produit_id}
                                                onChange={(e) => handleItemChange(index, 'produit_id', e.target.value)}
                                                className={`w-full p-1.5 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm ${errors[`item_${index}`] ? 'border-red-500' : 'border-gray-300'}`}
                                                required
                                            >
                                                <option value="">Sélectionner</option>
                                                {filteredProducts.map(p => (
                                                    <option key={p.id} value={p.id}>{p.nom}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <input
                                                type="text"
                                                value={item.type}
                                                onChange={(e) => handleItemChange(index, 'type', e.target.value)}
                                                className="w-full p-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                            />
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <input
                                                type="number"
                                                value={item.quantite_rouleau}
                                                onChange={(e) => handleItemChange(index, 'quantite_rouleau', parseInt(e.target.value) || 0)}
                                                className="w-full p-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                                min="0"
                                            />
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <input
                                                type="number"
                                                value={item.prix_rouleau}
                                                onChange={(e) => handleItemChange(index, 'prix_rouleau', parseFloat(e.target.value) || 0)}
                                                className="w-full p-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                                min="0"
                                            />
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <input
                                                type="number"
                                                value={item.quantite_balle}
                                                onChange={(e) => handleItemChange(index, 'quantite_balle', parseInt(e.target.value) || 0)}
                                                className="w-full p-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                                min="0"
                                            />
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            <input
                                                type="number"
                                                value={item.prix_balle}
                                                onChange={(e) => handleItemChange(index, 'prix_balle', parseFloat(e.target.value) || 0)}
                                                className="w-full p-1.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                                                min="0"
                                            />
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {calculateItemTotal(item).toLocaleString('fr-DZ', {minimumFractionDigits: 2})} DA
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                type="button"
                                                onClick={() => removeItem(index)}
                                                className="text-red-600 hover:text-red-900 p-1.5 rounded-full hover:bg-red-50"
                                                title="Supprimer"
                                            >
                                                <FaTrash />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Add Item Button */}
                        <div className="flex justify-center">
                            <button
                                type="button"
                                onClick={addItem}
                                className="flex items-center px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                            >
                                <FaPlus className="mr-2" />
                                Ajouter un Article
                            </button>
                        </div>
                    </div>

                    {/* Form Actions */}
                    <div className="flex justify-between items-center pt-6 border-t border-gray-200">
                        <div className="text-lg font-bold text-gray-800">
                            Total: {form.prix_apres_remise.toLocaleString('fr-DZ', {minimumFractionDigits: 2})} DA
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2.5 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 font-medium transition-colors"
                            >
                                Annuler
                            </button>
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex items-center px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {isSubmitting ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Traitement...
                                    </>
                                ) : (
                                    <>
                                        <FaCheck className="mr-2" />
                                        {initialData?.id ? 'Mettre à Jour' : 'Enregistrer'}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {showProductForm && (
                <ProductForm
                    isOpen={showProductForm}
                    onClose={() => setShowProductForm(false)}
                    onSubmit={handleCreateProduct}
                />
            )}
        </div>
    );
}