import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, Package, DollarSign, RotateCcw, Calendar, Clock, CheckCircle, TrendingUp, FileText } from 'lucide-react';
import axios from 'axios';
import Sidebar from '../components/Sidebar'
function FsalaManager() {
    const [fsalas, setFsalas] = useState([]);
    const [matlas, setMatlas] = useState([]);
    const [formData, setFormData] = useState({
        matla_id: '',
        type: '',
        taille: '',
        quantite_par_taille_totale: '',
        quantite_par_taille_utilisee: '',
        quantite_totale: '',
        prix_par_piece: '',
        statut: 'en cours'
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

    const API_BASE = 'http://localhost:5000/api/fsala';
    const MATLA_API = 'http://localhost:5000/api/matlas';

    const fetchFsalas = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(API_BASE);
            setFsalas(response.data);
        } catch (error) {
            console.error('Erreur lors du chargement des fsalas', error);
            setErrorMessage('Erreur lors du chargement des données');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchMatlas = async () => {
        try {
            const response = await axios.get(`${MATLA_API}/en-cours`);
            setMatlas(response.data);
        } catch (error) {
            console.error('Erreur lors du chargement des matlas', error);
            setErrorMessage('Impossible de charger les matlas disponibles');
        }
    };

    useEffect(() => {
        fetchFsalas();
        fetchMatlas();
    }, []);

    const calculateTotalQuantity = () => {
        const total = parseInt(formData.quantite_par_taille_totale) || 0;
        const used = parseInt(formData.quantite_par_taille_utilisee) || 0;
        return Math.max(total - used, 0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        const payload = {
            ...formData,
            // La quantité restante est maintenant gérée par la colonne générée dans la base de données
        };

        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                }
            };

            if (editingId) {
                await axios.put(`${API_BASE}/${editingId}`, payload, config);
                setSuccessMessage('Fsala modifié avec succès');
            } else {
                await axios.post(API_BASE, payload, config);
                setSuccessMessage('Fsala ajouté avec succès');
            }

            resetForm();
            fetchFsalas();
        } catch (error) {
            console.error('Erreur lors de l\'envoi du formulaire', error);
            if (error.response) {
                setErrorMessage(error.response.data?.error || error.message);
            } else {
                setErrorMessage('Erreur de connexion au serveur');
            }
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            matla_id: '',
            type: '',
            taille: '',
            quantite_par_taille_totale: '',
            quantite_par_taille_utilisee: '',
            quantite_totale: '',
            prix_par_piece: '',
            statut: 'en cours'
        });
        setEditingId(null);
    };

    const handleEdit = (fsala) => {
        setFormData({
            matla_id: fsala.matla_id,
            type: fsala.type,
            taille: fsala.taille,
            quantite_par_taille_totale: fsala.quantite_par_taille_totale.toString(),
            quantite_par_taille_utilisee: fsala.quantite_par_taille_utilisee.toString(),
            quantite_totale: fsala.quantite_totale.toString(),
            prix_par_piece: fsala.prix_par_piece,
            statut: fsala.statut
        });
        setEditingId(fsala.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDeleteClick = (id) => {
        setDeleteId(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;

        setIsLoading(true);
        try {
            await axios.delete(`${API_BASE}/${deleteId}`);
            setSuccessMessage('Fsala supprimé avec succès');
            fetchFsalas();
        } catch (error) {
            console.error('Erreur lors de la suppression', error);
            setErrorMessage(error.response?.data?.error || 'Erreur lors de la suppression');
        } finally {
            setIsLoading(false);
            setShowDeleteModal(false);
            setDeleteId(null);
            setTimeout(() => {
                setSuccessMessage('');
                setErrorMessage('');
            }, 3000);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        if (name === 'quantite_par_taille_totale' || name === 'quantite_par_taille_utilisee') {
            const quantite_totale = calculateTotalQuantity();
            setFormData(prev => ({
                ...prev,
                quantite_totale: quantite_totale.toString()
            }));
        }
    };

    const filterFsalasByDate = (fsalasList) => {
        if (!dateFilter.startDate && !dateFilter.endDate) return fsalasList;

        return fsalasList.filter(fsala => {
            const fsalaDate = new Date(fsala.date || fsala.created_at);
            const start = dateFilter.startDate ? new Date(dateFilter.startDate) : null;
            const end = dateFilter.endDate ? new Date(dateFilter.endDate) : null;

            if (start && end) {
                return fsalaDate >= start && fsalaDate <= end;
            } else if (start) {
                return fsalaDate >= start;
            } else if (end) {
                return fsalaDate <= end;
            }
            return true;
        });
    };

    const filteredFsalas = filterFsalasByDate(
        fsalas.filter(fsala =>
            (fsala.type && fsala.type.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (fsala.taille && fsala.taille.toLowerCase().includes(searchQuery.toLowerCase()))
        ));

    const enCoursFsalas = filteredFsalas.filter(f => f.statut === 'en cours');
    const termineFsalas = filteredFsalas.filter(f => f.statut === 'terminé');

    const currentFsalas = activeTab === 'en cours' ? enCoursFsalas : termineFsalas;

    const totalValue = fsalas.reduce((sum, fsala) => sum + (parseFloat(fsala.prix_par_piece) * parseInt(fsala.quantite_par_taille_totale || 0)), 0);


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
                                        <h1 className="text-3xl font-bold mb-2">Gestion des Fsala</h1>
                                        <p className="text-blue-100 text-lg">Système de gestion des pièces de
                                            matelas</p>
                                    </div>
                                </div>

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
                                        <div className="text-2xl font-bold text-white">{termineFsalas.length}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 py-8">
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

                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8 border border-gray-100">
                            <div
                                className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                        <Plus className="w-6 h-6 mr-3 text-indigo-600"/>
                                        {editingId ? 'Modifier un Fsala' : 'Nouveau Fsala'}
                                    </h2>
                                    {editingId && (
                                        <button
                                            onClick={resetForm}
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
                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Matla
                                                *</label>
                                            <select
                                                name="matla_id"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.matla_id}
                                                onChange={handleInputChange}
                                                required
                                            >
                                                <option
                                                    value="">{matlas.length === 0 ? "Chargement..." : "Sélectionner un matla"}</option>
                                                {matlas.map(matla => (
                                                    <option key={matla.id} value={matla.id}>
                                                        {matla.nom_matla} - {matla.type_tissu}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Type
                                                *</label>
                                            <input
                                                type="text"
                                                name="type"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.type}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="Type de pièce"
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Taille
                                                *</label>
                                            <input
                                                type="text"
                                                name="taille"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.taille}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="Ex: 160x200, 180x200"
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Quantité
                                                Totale *</label>
                                            <input
                                                type="text"
                                                name="quantite_par_taille_totale"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.quantite_par_taille_totale}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="0"
                                                pattern="[0-9.,]*"
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Quantité
                                                Utilisée</label>
                                            <input
                                                type="text"
                                                name="quantite_par_taille_utilisee"
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                value={formData.quantite_par_taille_utilisee}
                                                onChange={handleInputChange}
                                                placeholder="0"
                                                pattern="[0-9.,]*"
                                                min="0"
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Quantité
                                                Restante</label>
                                            <input
                                                type="text"
                                                className="w-full px-4 py-3 border border-emerald-200 rounded-xl bg-emerald-50 text-emerald-700 font-semibold shadow-sm"
                                                value={calculateTotalQuantity()}
                                                readOnly
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Prix par
                                                Pièce (DA) *</label>
                                            <div className="relative">
                                                <div
                                                    className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <DollarSign className="h-5 w-5 text-gray-400"/>
                                                </div>
                                                <input
                                                    type="text"
                                                    name="prix_par_piece"
                                                    className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                    value={formData.prix_par_piece}
                                                    onChange={handleInputChange}
                                                    required
                                                    placeholder="0.00"
                                                    pattern="[0-9.,]*"
                                                    min="0"
                                                />
                                            </div>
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
                                                    {editingId ? 'Mettre à jour' : 'Ajouter le Fsala'}
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl shadow-xl mb-8 border border-gray-100">
                            <div className="p-6">
                                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                                    <div className="flex-1 relative">
                                        <Search
                                            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"/>
                                        <input
                                            type="text"
                                            placeholder="Rechercher par type ou taille..."
                                            className="pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => setDateFilter({startDate: '', endDate: ''})}
                                            className="flex items-center px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                                        >
                                            <RotateCcw className="w-4 h-4 mr-2"/>
                                            Réinitialiser
                                        </button>
                                    </div>
                                </div>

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
                                </div>
                            </div>
                        </div>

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
                                            En cours ({enCoursFsalas.length})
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
                                            Historique - Terminé ({termineFsalas.length})
                                        </div>
                                    </button>
                                </nav>
                            </div>

                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        {activeTab === 'en cours' ? 'Fsala en cours de production' : 'Historique des fsala terminés'}
                                    </h3>
                                    <div className="text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-full">
                                        {currentFsalas.length} {currentFsalas.length === 1 ? 'élément' : 'éléments'}
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">ID
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Matla
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Taille
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Qté
                                                Totale
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Qté
                                                Utilisée
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Qté
                                                Restante
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Prix/pièce
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {isLoading ? (
                                            <tr>
                                                <td colSpan="10" className="px-6 py-12 text-center">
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
                                        ) : currentFsalas.length === 0 ? (
                                            <tr>
                                                <td colSpan="10" className="px-6 py-12 text-center text-gray-500">
                                                    <div className="flex flex-col items-center justify-center">
                                                        {activeTab === 'en cours' ? (
                                                            <>
                                                                <Clock className="w-16 h-16 text-gray-300 mb-4"/>
                                                                <p className="text-xl font-medium mb-2">Aucun fsala en
                                                                    cours</p>
                                                                <p className="text-sm">Commencez par ajouter un nouveau
                                                                    fsala</p>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <FileText className="w-16 h-16 text-gray-300 mb-4"/>
                                                                <p className="text-xl font-medium mb-2">Aucun fsala
                                                                    terminé</p>
                                                                <p className="text-sm">L'historique apparaîtra ici</p>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            currentFsalas.map((fsala) => (
                                                <tr key={fsala.id}
                                                    className="hover:bg-gray-50 transition-colors duration-200">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">#{fsala.id}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {fsala.nom_matla || 'N/A'}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    {fsala.type}
                                                </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">{fsala.taille}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div
                                                            className="text-sm text-gray-900">{fsala.quantite_par_taille_totale}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div
                                                            className="text-sm text-gray-900">{fsala.quantite_par_taille_utilisee}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                    fsala.quantite_par_taille_reste > 0
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-red-100 text-red-800'
                                                }`}>
                                                    {fsala.quantite_par_taille_reste}
                                                </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-bold text-emerald-600">
                                                            {parseFloat(fsala.prix_par_piece).toFixed(2)} DA
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">
                                                            <div className="flex items-center">
                                                                <Calendar className="w-4 h-4 mr-1 text-gray-400"/>
                                                                {fsala.date ? new Date(fsala.date).toLocaleDateString('fr-FR') : 'N/A'}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <div className="flex justify-end space-x-2">
                                                            <button
                                                                onClick={() => handleEdit(fsala)}
                                                                className="text-indigo-600 hover:text-indigo-900 p-2 rounded-lg hover:bg-indigo-50 transition-colors duration-200"
                                                                title="Modifier"
                                                            >
                                                                <Edit className="w-4 h-4"/>
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteClick(fsala.id)}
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

                                {currentFsalas.length > 0 && (
                                    <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-gray-900">
                                                    {currentFsalas.length}
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    {activeTab === 'en cours' ? 'En production' : 'Terminés'}
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-emerald-600">
                                                    {currentFsalas
                                                        .reduce((sum, fsala) => {
                                                            const prix = parseFloat(fsala.prix_par_piece) || 0;
                                                            const quantite = parseInt(fsala.quantite_par_taille_totale) || 0;
                                                            return sum + (prix * quantite);
                                                        }, 0)
                                                        .toFixed(2)} DA
                                                </div>
                                                <div className="text-sm text-gray-600">Valeur totale</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-blue-600">
                                                    {currentFsalas.reduce((sum, fsala) => sum + parseInt(fsala.quantite_par_taille_totale || 0), 0)}
                                                </div>
                                                <div className="text-sm text-gray-600">Total pièces</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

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
                                        Êtes-vous sûr de vouloir supprimer ce fsala ? Cette action est irréversible.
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

export default FsalaManager;