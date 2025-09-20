import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Package, DollarSign, RotateCcw, Calendar, Filter, Clock, CheckCircle, TrendingUp, FileText } from 'lucide-react';
import Sidebar from '../components/Sidebar';
function Matlas() {
    const [matlas, setMatlas] = useState([]);
    const [produits, setProduits] = useState([]);
    const [formData, setFormData] = useState({
        nom_matla: '',
        type_tissu: '',
        prix_metre: '',
        quantite_rouleaux: '',
        quantite_metre: '',
        description: '',
        statut: 'en cours',
        prix_total: 0,
        produit_id: ''
    });
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [activeTab, setActiveTab] = useState('en cours');
    const [dateFilter, setDateFilter] = useState({
        startDate: '',
        endDate: ''
    });
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);

    const API_BASE = 'http://localhost:5000/api/matlas';
    const PRODUITS_API = 'http://localhost:5000/api/produits';

    const fetchMatlas = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(API_BASE);
            const data = await response.json();
            setMatlas(data);
            setIsLoading(false);
        } catch (error) {
            console.error('Erreur lors du chargement des matlas', error);
            setErrorMessage('Erreur lors du chargement des données');
            setIsLoading(false);
        }
    };

    const fetchProduits = async () => {
        try {
            const response = await fetch(PRODUITS_API);
            const data = await response.json();
            setProduits(data);
        } catch (error) {
            console.error('Erreur lors du chargement des produits', error);
        }
    };

    useEffect(() => {
        fetchMatlas();
        fetchProduits();
    }, []);

    const calculateTotalPrice = () => {
        const prixMetre = parseFloat(formData.prix_metre) || 0;
        const quantiteMetre = parseFloat(formData.quantite_metre) || 0;
        return (prixMetre * quantiteMetre).toFixed(2);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        const prix_total = calculateTotalPrice();

        try {
            const method = editingId ? 'PUT' : 'POST';
            const url = editingId ? `${API_BASE}/${editingId}` : API_BASE;

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...formData,
                    prix_total: parseFloat(prix_total),
                    matla: formData.description,
                    quantite_bale: 0 // Valeur par défaut
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Erreur lors de l\'envoi des données');
            }

            setFormData({
                nom_matla: '',
                type_tissu: '',
                prix_metre: '',
                quantite_rouleaux: '',
                quantite_metre: '',
                description: '',
                statut: 'en cours',
                prix_total: 0,
                produit_id: ''
            });
            setEditingId(null);
            setSuccessMessage(editingId ? 'Matla modifié avec succès' : 'Matla ajouté avec succès');
            setTimeout(() => setSuccessMessage(''), 3000);
            fetchMatlas();
        } catch (error) {
            console.error('Erreur lors de l\'envoi du formulaire', error);
            setErrorMessage(error.message || 'Erreur lors de l\'opération');
            setTimeout(() => setErrorMessage(''), 3000);
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = (matla) => {
        setFormData({
            ...matla,
            description: matla.matla
        });
        setEditingId(matla.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const [showFilters, setShowFilters] = useState(false);

    const handleDeleteClick = (id) => {
        setDeleteId(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;

        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE}/${deleteId}`, { method: 'DELETE' });
            if (!response.ok) {
                throw new Error('Erreur lors de la suppression');
            }
            setSuccessMessage('Matla supprimé avec succès');
            setTimeout(() => setSuccessMessage(''), 3000);
            fetchMatlas();
        } catch (error) {
            console.error('Erreur lors de la suppression', error);
            setErrorMessage(error.message || 'Erreur lors de la suppression');
            setTimeout(() => setErrorMessage(''), 3000);
        } finally {
            setIsLoading(false);
            setShowDeleteModal(false);
            setDeleteId(null);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce matla?')) return;

        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' });
            if (!response.ok) {
                throw new Error('Erreur lors de la suppression');
            }
            setSuccessMessage('Matla supprimé avec succès');
            setTimeout(() => setSuccessMessage(''), 3000);
            fetchMatlas();
        } catch (error) {
            console.error('Erreur lors de la suppression', error);
            setErrorMessage(error.message || 'Erreur lors de la suppression');
            setTimeout(() => setErrorMessage(''), 3000);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setFormData({
            nom_matla: '',
            type_tissu: '',
            prix_metre: '',
            quantite_rouleaux: '',
            quantite_metre: '',
            description: '',
            statut: 'en cours',
            prix_total: 0,
            produit_id: ''
        });
        setEditingId(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (name === 'prix_metre' || name === 'quantite_metre') {
            const prix_total = calculateTotalPrice();
            setFormData(prev => ({
                ...prev,
                prix_total: parseFloat(prix_total)
            }));
        }
    };

    const filterMatlasByDate = (matlasList) => {
        if (!dateFilter.startDate && !dateFilter.endDate) return matlasList;

        return matlasList.filter(matla => {
            // Utiliser created_at ou date_creation selon votre structure de base de données
            const matlaDate = new Date(matla.created_at || matla.date_creation || matla.date_modification);
            const start = dateFilter.startDate ? new Date(dateFilter.startDate) : null;
            const end = dateFilter.endDate ? new Date(dateFilter.endDate) : null;

            if (start && end) {
                return matlaDate >= start && matlaDate <= end;
            } else if (start) {
                return matlaDate >= start;
            } else if (end) {
                return matlaDate <= end;
            }
            return true;
        });
    };

    const filteredMatlas = filterMatlasByDate(
        matlas.filter(matla =>
            matla.nom_matla.toLowerCase().includes(searchQuery.toLowerCase()) ||
            matla.type_tissu.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const enCoursMatlas = filteredMatlas.filter(m => m.statut === 'en cours');
    const termineMatlas = filteredMatlas.filter(m => m.statut === 'terminé');

    const currentMatlas = activeTab === 'en cours' ? enCoursMatlas : termineMatlas;

    const totalValue = matlas.reduce((sum, matla) => sum + parseFloat(matla.prix_total), 0);
    const completedValue = termineMatlas.reduce((sum, matla) => sum + parseFloat(matla.prix_total), 0);

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar */}
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed}/>

            {/* Main Content */}
            <main
                className={`flex-1 overflow-y-auto transition-all duration-300 ${
                    isCollapsed ? 'ml-16 lg:ml-20' : 'ml-64 lg:ml-72'
                }`}
            >
                <div className="p-6 lg:p-8">
                    {/* Header avec gradient et statistiques */}
                    <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 shadow-2xl">
                        <div className="max-w-7xl mx-auto px-4 py-8">
                            <div
                                className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                                <div className="flex items-center text-white">
                                    <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl mr-6 shadow-lg">
                                        <Package className="w-8 h-8 text-white"/>
                                    </div>
                                    <div>
                                        <h1 className="text-3xl font-bold mb-2">Gestion des Matlas</h1>
                                        <p className="text-blue-100 text-lg">Système de gestion avancé pour votre
                                            atelier de couture</p>
                                    </div>
                                </div>

                                {/* Statistiques en temps réel */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                                        <div className="flex items-center justify-center mb-2">
                                            <TrendingUp className="w-5 h-5 text-green-300 mr-2"/>
                                            <span className="text-green-300 text-sm font-medium">Valeur Totale</span>
                                        </div>
                                        <div className="text-2xl font-bold text-white">{totalValue.toFixed(2)} DA</div>
                                    </div>
                                    <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 text-center">
                                        <div className="flex items-center justify-center mb-2">
                                            <CheckCircle className="w-5 h-5 text-blue-300 mr-2"/>
                                            <span className="text-blue-300 text-sm font-medium">Terminés</span>
                                        </div>
                                        <div className="text-2xl font-bold text-white">{termineMatlas.length}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 py-8">
                        {/* Messages d'état */}
                        {successMessage && (
                            <div
                                className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl shadow-sm">
                                <div className="flex items-center">
                                    <CheckCircle className="w-5 h-5 mr-3"/>
                                    {successMessage}
                                </div>
                            </div>
                        )}

                        {errorMessage && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl shadow-sm">
                                <div className="flex items-center">
                                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                              d="M6 18L18 6M6 6l12 12"></path>
                                    </svg>
                                    {errorMessage}
                                </div>
                            </div>
                        )}

                        {/* Formulaire avec design moderne */}
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8 border border-gray-100">
                            <div
                                className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                        <Plus className="w-6 h-6 mr-3 text-indigo-600"/>
                                        {editingId ? 'Modifier un Matla' : 'Nouveau Matla'}
                                    </h2>
                                    {editingId && (
                                        <button
                                            onClick={handleReset}
                                            className="flex items-center px-4 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-white/80 rounded-lg transition-all duration-200"
                                        >
                                            <RotateCcw className="w-4 h-4 mr-2"/>
                                            Annuler
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="p-8">
                                <form onSubmit={handleSubmit}>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {/* Champs du formulaire avec design amélioré */}
                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Nom du
                                                Matla *</label>
                                            <input
                                                type="text"
                                                name="nom_matla"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.nom_matla}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="Entrez le nom du matla"
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Type de
                                                Tissu *</label>
                                            <input
                                                type="text"
                                                name="type_tissu"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.type_tissu}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="Ex: Coton, Soie, Velours"
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Produit
                                                *</label>
                                            <select
                                                name="produit_id"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.produit_id}
                                                onChange={handleInputChange}
                                                required
                                            >
                                                <option value="">Sélectionner un produit</option>
                                                {produits.map(produit => (
                                                    <option key={produit.id} value={produit.id}>
                                                        {produit.nom}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Prix par
                                                Mètre (DA) *</label>
                                            <div className="relative">
                                                <div
                                                    className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <DollarSign className="h-5 w-5 text-gray-400"/>
                                                </div>
                                                <input
                                                    type="text"
                                                    name="prix_metre"
                                                    className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                    value={formData.prix_metre}
                                                    onChange={handleInputChange}
                                                    required
                                                    placeholder="0.00"
                                                    pattern="[0-9.,]*"
                                                />
                                            </div>
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Quantité
                                                (Rouleaux)</label>
                                            <input
                                                type="text"
                                                name="quantite_rouleaux"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.quantite_rouleaux}
                                                onChange={handleInputChange}
                                                placeholder="0"
                                                pattern="[0-9.,]*"
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Quantité
                                                (Mètres)</label>
                                            <input
                                                type="text"
                                                name="quantite_metre"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.quantite_metre}
                                                onChange={handleInputChange}
                                                placeholder="0"
                                                pattern="[0-9.,]*"
                                            />
                                        </div>

                                        <div className="group">
                                            <label
                                                className="block text-sm font-semibold text-gray-700 mb-2">Statut</label>
                                            <select
                                                name="statut"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.statut}
                                                onChange={handleInputChange}
                                            >
                                                <option value="en cours">En cours</option>
                                                <option value="terminé">Terminé</option>
                                            </select>
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Prix Total
                                                (DA)</label>
                                            <div className="relative">
                                                <div
                                                    className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <DollarSign className="h-5 w-5 text-emerald-500"/>
                                                </div>
                                                <input
                                                    type="text"
                                                    className="pl-10 w-full px-4 py-3 border border-emerald-200 rounded-xl bg-emerald-50 text-emerald-700 font-semibold shadow-sm"
                                                    value={calculateTotalPrice()}
                                                    readOnly
                                                />
                                            </div>
                                        </div>

                                        <div className="md:col-span-2 lg:col-span-3 group">
                                            <label
                                                className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
                                            <textarea
                                                rows={4}
                                                name="description"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400 resize-none"
                                                value={formData.description}
                                                onChange={handleInputChange}
                                                placeholder="Ajoutez une description détaillée..."
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-8 flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className={`inline-flex items-center px-8 py-4 border border-transparent rounded-xl shadow-lg text-white font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105 ${
                                                editingId
                                                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 focus:ring-indigo-500'
                                                    : 'bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 focus:ring-emerald-500'
                                            }`}
                                        >
                                            {isLoading ? (
                                                <>
                                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                                                         xmlns="http://www.w3.org/2000/svg" fill="none"
                                                         viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10"
                                                                stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor"
                                                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    En cours...
                                                </>
                                            ) : (
                                                <>
                                                    <Plus className="w-5 h-5 mr-2 -ml-1"/>
                                                    {editingId ? 'Mettre à jour' : 'Ajouter le Matla'}
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Barre de recherche et filtres */}
                        <div className="bg-white rounded-2xl shadow-xl mb-8 border border-gray-100">
                            <div className="p-6">
                                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                                    <div className="flex-1 relative">
                                        <Search
                                            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"/>
                                        <input
                                            type="text"
                                            placeholder="Rechercher par nom ou type de tissu..."
                                            className="pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => setShowFilters(!showFilters)}
                                            className="flex items-center px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                                        >
                                            <Filter className="w-4 h-4 mr-2"/>
                                            Filtres
                                        </button>
                                    </div>
                                </div>

                                {/* Filtres par date */}
                                {showFilters && (
                                    <div className="mt-6 p-4 bg-gray-50 rounded-xl border">
                                        <h3 className="text-sm font-semibold text-gray-700 mb-4 flex items-center">
                                            <Calendar className="w-4 h-4 mr-2"/>
                                            Filtrer par période
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-600 mb-2">Date de
                                                    début</label>
                                                <input
                                                    type="date"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                    value={dateFilter.startDate}
                                                    onChange={(e) => setDateFilter(prev => ({
                                                        ...prev,
                                                        startDate: e.target.value
                                                    }))}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-600 mb-2">Date de
                                                    fin</label>
                                                <input
                                                    type="date"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                    value={dateFilter.endDate}
                                                    onChange={(e) => setDateFilter(prev => ({
                                                        ...prev,
                                                        endDate: e.target.value
                                                    }))}
                                                />
                                            </div>
                                        </div>
                                        <div className="mt-4 flex gap-2">
                                            <button
                                                onClick={() => setDateFilter({startDate: '', endDate: ''})}
                                                className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                                            >
                                                Réinitialiser
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Onglets de statut */}
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                            <div className="border-b border-gray-200">
                                <nav className="flex space-x-8 px-6">
                                    <button
                                        onClick={() => setActiveTab('en cours')}
                                        className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                                            activeTab === 'en cours'
                                                ? 'border-orange-500 text-orange-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <div className="flex items-center">
                                            <Clock className="w-4 h-4 mr-2"/>
                                            En cours ({enCoursMatlas.length})
                                        </div>
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('terminé')}
                                        className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                                            activeTab === 'terminé'
                                                ? 'border-emerald-500 text-emerald-600'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        <div className="flex items-center">
                                            <CheckCircle className="w-4 h-4 mr-2"/>
                                            Historique - Terminé ({termineMatlas.length})
                                        </div>
                                    </button>
                                </nav>
                            </div>

                            {/* Contenu des onglets */}
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        {activeTab === 'en cours' ? 'Matlas en cours de production' : 'Historique des matlas terminés'}
                                    </h3>
                                    <div className="text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-full">
                                        {currentMatlas.length} {currentMatlas.length === 1 ? 'élément' : 'éléments'}
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Matla
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Prix/m
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Quantité
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Total
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Description
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {isLoading ? (
                                            <tr>
                                                <td colSpan="8" className="px-6 py-12 text-center">
                                                    <div className="flex justify-center items-center">
                                                        <svg className="animate-spin h-8 w-8 text-indigo-600"
                                                             xmlns="http://www.w3.org/2000/svg" fill="none"
                                                             viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10"
                                                                    stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor"
                                                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                        </svg>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : currentMatlas.length === 0 ? (
                                            <tr>
                                                <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                                                    <div className="flex flex-col items-center justify-center">
                                                        {activeTab === 'en cours' ? (
                                                            <>
                                                                <Clock className="w-16 h-16 text-gray-300 mb-4"/>
                                                                <p className="text-xl font-medium mb-2">Aucun matla en
                                                                    cours</p>
                                                                <p className="text-sm">Commencez par ajouter un nouveau
                                                                    matla</p>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <FileText className="w-16 h-16 text-gray-300 mb-4"/>
                                                                <p className="text-xl font-medium mb-2">Aucun matla
                                                                    terminé</p>
                                                                <p className="text-sm">L'historique apparaîtra ici</p>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            currentMatlas.map((matla) => (
                                                <tr key={matla.id}
                                                    className="hover:bg-gray-50 transition-colors duration-200">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className={`w-3 h-3 rounded-full mr-3 ${
                                                                matla.statut === 'terminé' ? 'bg-emerald-400' : 'bg-orange-400'
                                                            }`}></div>
                                                            <div>
                                                                <div
                                                                    className="text-sm font-semibold text-gray-900">{matla.nom_matla}</div>
                                                                <div className="text-xs text-gray-500">#{matla.id}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                    <span
                                                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                        {matla.type_tissu}
                                                    </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div
                                                            className="text-sm font-medium text-gray-900">{parseFloat(matla.prix_metre).toFixed(2)} DA
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">
                                                            <div>{matla.quantite_rouleaux} rouleaux</div>
                                                            <div
                                                                className="text-xs text-gray-500">{matla.quantite_metre} mètres
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-bold text-emerald-600">
                                                            {parseFloat(matla.prix_total).toFixed(2)} DA
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">
                                                            <div className="flex items-center">
                                                                <Calendar className="w-4 h-4 mr-1 text-gray-400"/>
                                                                {matla.created_at ?
                                                                    new Date(matla.created_at).toLocaleDateString('fr-FR') :
                                                                    matla.date_creation ?
                                                                        new Date(matla.date_creation).toLocaleDateString('fr-FR') :
                                                                        'N/A'
                                                                }
                                                            </div>
                                                            {(matla.updated_at || matla.date_modification) &&
                                                                (matla.updated_at !== matla.created_at || matla.date_modification !== matla.date_creation) && (
                                                                    <div className="text-xs text-gray-500 mt-1">
                                                                        Modifié: {matla.updated_at ?
                                                                        new Date(matla.updated_at).toLocaleDateString('fr-FR') :
                                                                        new Date(matla.date_modification).toLocaleDateString('fr-FR')
                                                                    }
                                                                    </div>
                                                                )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm text-gray-500 max-w-xs truncate"
                                                             title={matla.matla}>
                                                            {matla.matla}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <div className="flex justify-end space-x-2">
                                                            <button
                                                                onClick={() => handleEdit(matla)}
                                                                className="text-indigo-600 hover:text-indigo-900 p-2 rounded-lg hover:bg-indigo-50 transition-colors duration-200"
                                                                title="Modifier"
                                                            >
                                                                <Edit className="w-4 h-4"/>
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteClick(matla.id)}
                                                                className="text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-colors duration-200"
                                                                title="Supprimer"
                                                            >
                                                                <Trash2 className="w-4 h-4"/>
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Résumé pour l'onglet actif */}
                                {currentMatlas.length > 0 && (
                                    <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-gray-900">
                                                    {currentMatlas.length}
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    {activeTab === 'en cours' ? 'En production' : 'Terminés'}
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-emerald-600">
                                                    {currentMatlas.reduce((sum, matla) => sum + parseFloat(matla.prix_total), 0).toFixed(2)} DA
                                                </div>
                                                <div className="text-sm text-gray-600">Valeur totale</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-blue-600">
                                                    {currentMatlas.reduce((sum, matla) => sum + parseFloat(matla.quantite_metre || 0), 0)} m
                                                </div>
                                                <div className="text-sm text-gray-600">Total mètres</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Modal de confirmation de suppression */}
                        {showDeleteModal && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
                                    <div className="flex items-center mb-4">
                                        <div
                                            className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                            <Trash2 className="w-5 h-5 text-red-600"/>
                                        </div>
                                        <div className="ml-4">
                                            <h3 className="text-lg font-semibold text-gray-900">Confirmer la
                                                suppression</h3>
                                        </div>
                                    </div>

                                    <p className="text-gray-600 mb-6">
                                        Êtes-vous sûr de vouloir supprimer ce matla ? Cette action est irréversible.
                                    </p>

                                    <div className="flex justify-end space-x-3">
                                        <button
                                            onClick={() => {
                                                setShowDeleteModal(false);
                                                setDeleteId(null);
                                            }}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors duration-200"
                                            disabled={isLoading}
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            onClick={confirmDelete}
                                            disabled={isLoading}
                                            className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200 flex items-center"
                                        >
                                            {isLoading ? (
                                                <>
                                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                                                         xmlns="http://www.w3.org/2000/svg" fill="none"
                                                         viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10"
                                                                stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor"
                                                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Suppression...
                                                </>
                                            ) : (
                                                <>
                                                    <Trash2 className="w-4 h-4 mr-2"/>
                                                    Supprimer
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>

    );
}

export default Matlas;