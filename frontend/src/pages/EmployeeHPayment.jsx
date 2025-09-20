import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Plus, Edit, Trash2, RotateCcw, User, Search, Calendar, DollarSign, CheckCircle, TrendingUp, FileText, History, CreditCard, ExternalLink } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import EmployeeHPaymentModal from '../components/EmployeeHPaymentModal';

const EMPLOYEE_API = 'http://localhost:5000/api/employee-h';
const API_URL = 'http://localhost:5000/api/employeeh-payment';

const EmployeeHPayment = () => {
    const navigate = useNavigate();
    const [payments, setPayments] = useState([]);
    const [form, setForm] = useState({
        employee_id: '',
        prix_par_piece: '',
        quantite: ''
    });
    const [editId, setEditId] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [dateFilter, setDateFilter] = useState({
        startDate: '',
        endDate: ''
    });
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [isCollapsed, setIsCollapsed] = useState(false);

    // États pour le système de prix par défaut
    const [defaultPrice, setDefaultPrice] = useState('5.00');
    const [showPriceConfig, setShowPriceConfig] = useState(false);
    const [tempPrice, setTempPrice] = useState('');

    // États pour la modal de paiement
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
    const [selectedEmployeeName, setSelectedEmployeeName] = useState('');

    // États pour le filtre par employé
    const [employeeFilter, setEmployeeFilter] = useState('');
    const [filteredEmployees, setFilteredEmployees] = useState([]);

    // États pour l'historique global
    const [showGlobalHistory, setShowGlobalHistory] = useState(false);
    const [globalHistoryData, setGlobalHistoryData] = useState([]);
    const [globalHistoryFilter, setGlobalHistoryFilter] = useState('');

    useEffect(() => {
        fetchData();
        fetchOptions();
        // Initialiser le formulaire avec le prix par défaut
        setForm(prev => ({ ...prev, prix_par_piece: defaultPrice }));
    }, [defaultPrice]);

    // Filtrer les employés selon le filtre
    useEffect(() => {
        if (employeeFilter.trim() === '') {
            setFilteredEmployees(employees);
        } else {
            const filtered = employees.filter(emp =>
                `${emp.first_name} ${emp.last_name}`.toLowerCase().includes(employeeFilter.toLowerCase())
            );
            setFilteredEmployees(filtered);
        }
    }, [employees, employeeFilter]);

    // Fonction pour récupérer l'historique global
    const fetchGlobalHistory = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get('http://localhost:5000/api/history-payments-H');
            setGlobalHistoryData(response.data.payments || []);
        } catch (err) {
            setError('Erreur lors du chargement de l\'historique global');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    // Filtrer l'historique global par nom
    const filteredGlobalHistory = globalHistoryData.filter(payment =>
        payment.employee_name && payment.employee_name.toLowerCase().includes(globalHistoryFilter.toLowerCase())
    );

    const fetchData = async (customFilters = {}) => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();

            // Ajoutez tous les filtres
            if (customFilters.employee_name) params.append('employee_name', customFilters.employee_name);
            if (customFilters.start_date) params.append('start_date', customFilters.start_date);
            if (customFilters.end_date) params.append('end_date', customFilters.end_date);

            console.log('Params envoyés:', params.toString()); // Debug
            const res = await axios.get(`${API_URL}?${params.toString()}`);
            setPayments(res.data.payments || []);

        } catch (err) {
            setError('Erreur lors du chargement des paiements');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchOptions = async () => {
        try {
            const eRes = await axios.get(EMPLOYEE_API);
            setEmployees(eRes.data);
        } catch (err) {
            setError('Erreur lors du chargement des options');
            console.error(err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    // Fonction pour ouvrir la configuration du prix
    const openPriceConfig = () => {
        setTempPrice(defaultPrice);
        setShowPriceConfig(true);
    };

    // Fonction pour sauvegarder le nouveau prix par défaut
    const savePriceConfig = () => {
        if (tempPrice && !isNaN(parseFloat(tempPrice))) {
            setDefaultPrice(tempPrice);
            setForm(prev => ({ ...prev, prix_par_piece: tempPrice }));
            setShowPriceConfig(false);
            setSuccess('Prix par défaut mis à jour !');
            setTimeout(() => setSuccess(''), 2000);
        }
    };

    // Fonction pour utiliser le prix par défaut actuel
    const useDefaultPrice = () => {
        setForm(prev => ({ ...prev, prix_par_piece: defaultPrice }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        try {
            if (editId) {
                await axios.put(`${API_URL}/${editId}`, form);
                setSuccess('Paiement modifié avec succès');
            } else {
                await axios.post(API_URL, form);
                setSuccess('Paiement ajouté avec succès');
            }

            resetForm();
            fetchData();
        } catch (err) {
            setError(err.response?.data?.error || 'Erreur lors de l\'opération');
            console.error(err);
        } finally {
            setIsLoading(false);
            setTimeout(() => setSuccess(''), 3000);
        }
    };

    const handleEdit = (payment) => {
        setForm({
            employee_id: payment.employee_id,
            prix_par_piece: payment.prix_par_piece,
            quantite: payment.quantite
        });
        setEditId(payment.id);
    };

    const handleDeleteClick = (id) => {
        setDeleteId(id);
        setShowDeleteModal(true);
    };

    const confirmDelete = async () => {
        if (!deleteId) return;

        setIsLoading(true);
        try {
            await axios.delete(`${API_URL}/${deleteId}`);
            setSuccess('Paiement supprimé avec succès');
            fetchData();
        } catch (err) {
            setError('Erreur lors de la suppression');
            console.error(err);
        } finally {
            setIsLoading(false);
            setShowDeleteModal(false);
            setDeleteId(null);
            setTimeout(() => setSuccess(''), 3000);
        }
    };

    const resetForm = () => {
        setForm({
            employee_id: '',
            prix_par_piece: defaultPrice,
            quantite: ''
        });
        setEditId(null);
    };

    const calculateTotal = (payment) => {
        return (payment.prix_par_piece * payment.quantite).toFixed(2);
    };

    const applyFilters = () => {
        fetchData({
            employee_name: searchQuery,
            start_date: dateFilter.startDate,
            end_date: dateFilter.endDate
        });
        console.log('Filters:', {
            employee_name: searchQuery,
            start_date: dateFilter.startDate,
            end_date: dateFilter.endDate
        });
    };

    const resetFilters = () => {
        setSearchQuery('');
        setDateFilter({
            startDate: '',
            endDate: ''
        });
        setEmployeeFilter('');
        fetchData();
    };

    // Fonction pour ouvrir l'historique d'un employé
    const openEmployeeHistory = (employeeId) => {
        navigate(`/historique-paiementsh/`);
    };

    // Fonction pour ouvrir la modal de paiement
    const openPaymentModal = (employeeId, employeeName) => {
        setSelectedEmployeeId(employeeId);
        setSelectedEmployeeName(employeeName);
        setShowPaymentModal(true);
    };

    // Fonction pour fermer la modal de paiement
    const handlePaymentModalClose = () => {
        setShowPaymentModal(false);
        setSelectedEmployeeId(null);
        setSelectedEmployeeName('');
        // Optionnellement, rafraîchir les données
        fetchData();
    };

    // Fonction pour ouvrir la page demandée
    const openAllHPage = () => {
        navigate('/allH');
    };

    const totalValue = payments.reduce((sum, payment) => sum + (parseFloat(payment.prix_par_piece) * parseInt(payment.quantite || 0)), 0);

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
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center text-white">
                                        <div className="bg-white/20 backdrop-blur-sm p-4 rounded-2xl mr-6 shadow-lg">
                                            <User className="w-8 h-8 text-white"/>
                                        </div>
                                        <div>
                                            <h1 className="text-3xl font-bold mb-2">Gestion des Paiements Employés</h1>
                                            <p className="text-blue-100 text-lg">Suivi des paiements pour la production</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Bouton pour ouvrir la page demandée */}
                                <button
                                    onClick={openAllHPage}
                                    className="flex items-center px-6 py-3 bg-white text-indigo-600 rounded-xl hover:bg-indigo-50 transition-colors duration-200 shadow-lg"
                                >
                                    <ExternalLink className="w-5 h-5 mr-2" />
                                     Historique
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 py-8">
                        {success && (
                            <div
                                className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl shadow-sm">
                                <div className="flex items-center">
                                    <CheckCircle className="w-5 h-5 mr-3"/>
                                    {success}
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl shadow-sm">
                                <div className="flex items-center">
                                    <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                                              d="M6 18L18 6M6 6l12 12"></path>
                                    </svg>
                                    {error}
                                </div>
                            </div>
                        )}

                        {/* Formulaire */}
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-8 border border-gray-100">
                            <div
                                className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
                                <div className="flex justify-between items-center">
                                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                        <Plus className="w-6 h-6 mr-3 text-indigo-600"/>
                                        {editId ? 'Modifier un Paiement' : 'Nouveau Paiement'}
                                    </h2>
                                    {editId && (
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
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Employé *</label>
                                            <select
                                                name="employee_id"
                                                value={form.employee_id}
                                                onChange={handleChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                required
                                            >
                                                <option value="">Sélectionner</option>
                                                {employees.map((e) => (
                                                    <option key={e.id} value={e.id}>
                                                        {e.first_name} {e.last_name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Champ Prix avec système de configuration */}
                                        <div className="group">
                                            <div className="flex justify-between items-center mb-2">
                                                <label className="block text-sm font-semibold text-gray-700">
                                                    Prix/pièce * <span className="text-xs text-blue-600">(Défaut: {defaultPrice} DA)</span>
                                                </label>
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={useDefaultPrice}
                                                        className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                                                        title="Utiliser le prix par défaut"
                                                    >
                                                        Défaut
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={openPriceConfig}
                                                        className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
                                                        title="Configurer le prix par défaut"
                                                    >
                                                        Config
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <DollarSign className="h-5 w-5 text-gray-400"/>
                                                </div>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    name="prix_par_piece"
                                                    placeholder={defaultPrice}
                                                    value={form.prix_par_piece}
                                                    onChange={handleChange}
                                                    className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Quantité *</label>
                                            <input
                                                type="number"
                                                name="quantite"
                                                placeholder="0"
                                                value={form.quantite}
                                                onChange={handleChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-8 flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={isLoading}
                                            className={`inline-flex items-center px-8 py-4 border border-transparent rounded-xl shadow-lg text-white font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 transform hover:scale-105 ${
                                                editId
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
                                                    {editId ? 'Mettre à jour' : 'Ajouter le Paiement'}
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Filtres */}
                        <div className="bg-white rounded-2xl shadow-xl mb-8 border border-gray-100">
                            <div className="p-6">
                                <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                                    <div className="flex-1 relative">
                                        <Search
                                            className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"/>
                                        <input
                                            type="text"
                                            placeholder="Rechercher par nom d'employé..."
                                            className="pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={applyFilters}
                                            className="flex items-center px-4 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
                                        >
                                            <Search className="w-4 h-4 mr-2"/>
                                            Appliquer
                                        </button>
                                        <button
                                            onClick={resetFilters}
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
                                        Filtres avancés
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-600 mb-2">Date de début</label>
                                            <input
                                                type="date"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                value={dateFilter.startDate}
                                                onChange={(e) => setDateFilter({
                                                    ...dateFilter,
                                                    startDate: e.target.value
                                                })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-600 mb-2">Date de fin</label>
                                            <input
                                                type="date"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                value={dateFilter.endDate}
                                                onChange={(e) => setDateFilter({
                                                    ...dateFilter,
                                                    endDate: e.target.value
                                                })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tableau */}
                        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                            <div className="p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-lg font-semibold text-gray-800">
                                        Historique des Paiements
                                    </h3>
                                    <div className="text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-full">
                                        {payments.length} {payments.length === 1 ? 'paiement' : 'paiements'}
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Employé
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Prix/pièce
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
                                                className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {isLoading ? (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-12 text-center">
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
                                        ) : payments.length === 0 ? (
                                            <tr>
                                                <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                                    <div className="flex flex-col items-center justify-center">
                                                        <FileText className="w-16 h-16 text-gray-300 mb-4"/>
                                                        <p className="text-xl font-medium mb-2">Aucun paiement enregistré</p>
                                                        <p className="text-sm">Commencez par ajouter un nouveau paiement</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            payments.map((p) => (
                                                <tr key={p.id}
                                                    className="hover:bg-gray-50 transition-colors duration-200">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {p.first_name} {p.last_name}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">{p.prix_par_piece} DA</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">{p.quantite}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm font-bold text-emerald-600">
                                                            {calculateTotal(p)} DA
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">
                                                            <div className="flex items-center">
                                                                <Calendar className="w-4 h-4 mr-1 text-gray-400"/>
                                                                {new Date(p.date_operation).toLocaleDateString('fr-FR')}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                        <div className="flex justify-end space-x-2">
                                                            <button
                                                                onClick={() => handleEdit(p)}
                                                                className="text-indigo-600 hover:text-indigo-900 p-2 rounded-lg hover:bg-indigo-50 transition-colors duration-200"
                                                                title="Modifier"
                                                            >
                                                                <Edit className="w-4 h-4"/>
                                                            </button>
                                                            <button
                                                                onClick={() => openPaymentModal(p.employee_id, `${p.first_name} ${p.last_name}`)}
                                                                className="text-green-600 hover:text-green-900 p-2 rounded-lg hover:bg-green-50 transition-colors duration-200"
                                                                title="Effectuer un paiement"
                                                            >
                                                                <CreditCard className="w-4 h-4"/>
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteClick(p.id)}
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

                                {payments.length > 0 && (
                                    <div className="mt-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-gray-900">
                                                    {payments.length}
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    Productions
                                                </div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-emerald-600">
                                                    {totalValue.toFixed(2)} DA
                                                </div>
                                                <div className="text-sm text-gray-600">Valeur totale</div>
                                            </div>
                                            <div className="text-center">
                                                <div className="text-2xl font-bold text-blue-600">
                                                    {payments.reduce((sum, p) => sum + parseInt(p.quantite || 0), 0)}
                                                </div>
                                                <div className="text-sm text-gray-600">Total pièces</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Modal de suppression */}
                        {showDeleteModal && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
                                    <div className="flex items-center mb-4">
                                        <div
                                            className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                                            <Trash2 className="w-5 h-5 text-red-600"/>
                                        </div>
                                        <div className="ml-4">
                                            <h3 className="text-lg font-semibold text-gray-900">Confirmer la suppression</h3>
                                        </div>
                                    </div>

                                    <p className="text-gray-600 mb-6">
                                        Êtes-vous sûr de vouloir supprimer ce paiement ? Cette action est irréversible.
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

                        {/* Modal de configuration du prix */}
                        {showPriceConfig && (
                            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                                <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
                                    <div className="flex items-center mb-4">
                                        <div className="flex-shrink-0 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                                            <DollarSign className="w-5 h-5 text-green-600"/>
                                        </div>
                                        <div className="ml-4">
                                            <h3 className="text-lg font-semibold text-gray-900">Configurer le Prix par Défaut</h3>
                                        </div>
                                    </div>

                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Nouveau prix par défaut (DA)
                                        </label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            placeholder="Ex:5.00"
                                            value={tempPrice}
                                            onChange={(e) => setTempPrice(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                            autoFocus
                                        />
                                        <p className="text-xs text-gray-500 mt-1">
                                            Prix actuel : {defaultPrice} DA
                                        </p>
                                    </div>

                                    <div className="flex justify-end space-x-3">
                                        <button
                                            onClick={() => setShowPriceConfig(false)}
                                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors duration-200"
                                        >
                                            Annuler
                                        </button>
                                        <button
                                            onClick={savePriceConfig}
                                            className="px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors duration-200"
                                        >
                                            Sauvegarder
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Modal de paiement EmployeeHPaymentModal */}
            {showPaymentModal && (
                <EmployeeHPaymentModal
                    isOpen={showPaymentModal}
                    onClose={handlePaymentModalClose}
                    employeeId={selectedEmployeeId}
                    employeeName={selectedEmployeeName}
                />
            )}
        </div>
    );
};

export default EmployeeHPayment;