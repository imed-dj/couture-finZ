import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Plus,
    Edit,
    Trash2,
    RotateCcw,
    User,
    Search,
    Calendar,
    DollarSign,
    CheckCircle,
    TrendingUp,
    FileText,
    CreditCard,
    ExternalLink
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import EmployeeYPaymentModal from '../components/EmployeeYPaymentModal';

import { useNavigate } from 'react-router-dom';
const API_URL = 'http://localhost:5000/api/employeey-payment';
const EMPLOYEE_API = 'http://localhost:5000/api/employee-y';
const MATLA_API = 'http://localhost:5000/api/matlas/en-cours';
const FSALA_API = 'http://localhost:5000/api/fsala';

const EmployeePayment = () => {
    const navigate = useNavigate();
    const [payments, setPayments] = useState([]);
    const [form, setForm] = useState({
        employee_id: '',
        matla_id: '',
        fsala_id: '',
        taille: '',
        prix_par_piece: '',
        quantite_utilisee: ''
    });
    const [editId, setEditId] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [matlas, setMatlas] = useState([]);
    const [fsalas, setFsalas] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [filteredFsalas, setFilteredFsalas] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [dateFilter, setDateFilter] = useState({
        startDate: '',
        endDate: ''
    });
    const [filters, setFilters] = useState({
        fsala_type: '',
        taille: '',
        matla_id: '',
        matla_nom: ''
    });
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [isCollapsed, setIsCollapsed] = useState(false);

    // États pour la modal de paiement
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
    const [selectedEmployeeName, setSelectedEmployeeName] = useState('');

    useEffect(() => {
        fetchData();
        fetchOptions();
    }, []);

    const fetchData = async (customFilters = {}) => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();

            // Ajoutez tous les filtres
            if (customFilters.employee_name) params.append('employee_name', customFilters.employee_name);
            if (customFilters.matla_id) params.append('matla_id', customFilters.matla_id);
            if (customFilters.fsala_type) params.append('fsala_type', customFilters.fsala_type);
            if (customFilters.taille) params.append('taille', customFilters.taille);
            if (customFilters.start_date) params.append('start_date', customFilters.start_date);
            if (customFilters.end_date) params.append('end_date', customFilters.end_date);

            console.log('Params envoyés:', params.toString()); // Debug

            const res = await axios.get(`${API_URL}?${params.toString()}`);
            setPayments(res.data);
        } catch (err) {
            setError('Erreur lors du chargement des paiements');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchOptions = async () => {
        try {
            const [eRes, mRes, fRes] = await Promise.all([
                axios.get(EMPLOYEE_API),
                axios.get(MATLA_API),
                axios.get(FSALA_API),
            ]);
            setEmployees(eRes.data);
            setMatlas(mRes.data);
            setFsalas(fRes.data);
        } catch (err) {
            setError('Erreur lors du chargement des options');
            console.error(err);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));

        if (name === 'matla_id') {
            const filtered = fsalas.filter((fs) => fs.matla_id === parseInt(value));
            setFilteredFsalas(filtered);
            setForm((prev) => ({
                ...prev,
                fsala_id: '',
                taille: '',
                prix_par_piece: ''
            }));
        }

        if (name === 'fsala_id') {
            const selectedFsala = fsalas.find((fs) => fs.id === parseInt(value));
            if (selectedFsala) {
                console.log('Fsala sélectionné:', selectedFsala); // Debug
                console.log('Prix disponible:', selectedFsala.prix_par_piece || selectedFsala.prix_unitaire); // Debug

                setForm((prev) => ({
                    ...prev,
                    prix_par_piece: selectedFsala.prix_par_piece || selectedFsala.prix_unitaire,
                    taille: selectedFsala.taille
                }));
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        try {
            // Appel original
            if (editId) {
                await axios.put(`${API_URL}/${editId}`, form);
            } else {
                await axios.post(API_URL, form);
            }

            // Appel vers le NOUVEL endpoint pour employee-y-payments
            const Y_API = 'http://localhost:5000/api/employee-y-payments';

            if (editId) {
                await axios.put(`${Y_API}/${form.employee_id}`, form);
            } else {
                await axios.post(Y_API, form);
            }

            setSuccess('Paiement enregistré avec succès');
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
            matla_id: payment.matla_id,
            fsala_id: payment.fsala_id,
            prix_par_piece: payment.prix_par_piece,
            quantite_utilisee: payment.quantite_utilisee
        });
        setEditId(payment.id);
    };

    const handleDeleteClick = (id) => {
        setDeleteId(id);
        setShowDeleteModal(true);
    };

    // Nouvelle fonction pour ouvrir la modal de paiement
    const handlePayClick = (payment) => {
        setSelectedEmployeeId(payment.employee_id);
        setSelectedEmployeeName(`${payment.first_name} ${payment.last_name}`);
        setShowPaymentModal(true);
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
        }
    };

    const resetForm = () => {
        setForm({
            employee_id: '',
            matla_id: '',
            fsala_id: '',
            prix_par_piece: '',
            quantite_utilisee: ''
        });
        setEditId(null);
    };

    const calculateTotal = (payment) => {
        return (payment.prix_par_piece * payment.quantite_utilisee).toFixed(2);
    };

    const applyFilters = () => {
        fetchData({
            employee_name: searchQuery,
            matla_id: filters.matla_id,
            fsala_type: filters.fsala_type,
            taille: filters.taille,
            start_date: dateFilter.startDate,
            end_date: dateFilter.endDate
        });
        console.log('Filters:', {
            employee_name: searchQuery,
            matla_id: filters.matla_id,
            fsala_type: filters.fsala_type,
            taille: filters.taille,
            start_date: dateFilter.startDate,
            end_date: dateFilter.endDate
        });
    };

    const resetFilters = () => {
        setSearchQuery('');
        setFilters({
            fsala_type: '',
            taille: '',
            matla_id: '',
            matla_nom: ''
        });
        setDateFilter({
            startDate: '',
            endDate: ''
        });
        fetchData();
    };
    const openAllHPage = () => {
        navigate('/allY');
    };
    const totalValue = payments.reduce((sum, payment) => sum + (parseFloat(payment.prix_par_piece) * parseInt(payment.quantite_utilisee || 0)), 0);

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
                                        <User className="w-8 h-8 text-white"/>
                                    </div>
                                    <div>
                                        <h1 className="text-3xl font-bold mb-2">Gestion des Paiements Employés</h1>
                                        <p className="text-blue-100 text-lg">Suivi des paiements pour la production</p>
                                    </div>

                                </div>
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
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Employé
                                                *</label>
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

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Matla
                                                *</label>
                                            <select
                                                name="matla_id"
                                                value={form.matla_id}
                                                onChange={handleChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                required
                                            >
                                                <option value="">Sélectionner</option>
                                                {matlas.map((m) => (
                                                    <option key={m.id} value={m.id}>{m.nom_matla}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Fsala
                                                *</label>
                                            <select
                                                name="fsala_id"
                                                value={form.fsala_id}
                                                onChange={handleChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                required
                                            >
                                                <option value="">Sélectionner</option>
                                                {filteredFsalas.map((f) => (
                                                    <option key={f.id} value={f.id}>
                                                        {f.type} – {f.taille} - {f.prix_par_piece} DA
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="group">
                                            <label
                                                className="block text-sm font-semibold text-gray-700 mb-2">Taille</label>
                                            <input
                                                type="text"
                                                value={form.taille}
                                                readOnly
                                                className="w-full px-4 py-3 bg-gray-100 border border-gray-300 rounded-xl text-gray-700"
                                            />
                                        </div>

                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Prix/pièce *</label>
                                            <div className="relative">
                                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                    <DollarSign className="h-5 w-5 text-gray-400"/>
                                                </div>
                                                <input
                                                    type="text"
                                                    name="prix_par_piece"
                                                    placeholder="0.00"
                                                    value={form.prix_par_piece}
                                                    onChange={handleChange}
                                                    className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                    required
                                                    pattern="[0-9.,]*"
                                                />
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                Prix automatiquement rempli selon le fsala sélectionné, modifiable
                                            </p>
                                        </div>
                                        <div className="group">
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">Quantité
                                                *</label>
                                            <input
                                                type="text"
                                                name="quantite_utilisee"
                                                placeholder="0"
                                                value={form.quantite_utilisee}
                                                onChange={handleChange}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm transition-all duration-200 group-hover:border-gray-400"
                                                required
                                                pattern="[0-9.,]*"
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
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-600 mb-2">Type
                                                Fsala</label>
                                            <select
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                value={filters.fsala_type}
                                                onChange={(e) => setFilters({...filters, fsala_type: e.target.value})}
                                            >
                                                <option value="">Tous types</option>
                                                {[...new Set(fsalas.map(f => f.type))].map(type => (
                                                    <option key={type} value={type}>{type}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label
                                                className="block text-sm font-medium text-gray-600 mb-2">Taille</label>
                                            <select
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                value={filters.taille}
                                                onChange={(e) => setFilters({...filters, taille: e.target.value})}
                                            >
                                                <option value="">Toutes tailles</option>
                                                {[...new Set(fsalas.map(f => f.taille))].map(taille => (
                                                    <option key={taille} value={taille}>{taille}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label
                                                className="block text-sm font-medium text-gray-600 mb-2">Matla</label>
                                            <select
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                                value={filters.matla_id}
                                                onChange={(e) => setFilters({...filters, matla_id: e.target.value})}
                                            >
                                                <option value="">Tous matlas</option>
                                                {matlas.map(m => (
                                                    <option key={m.id} value={m.id}>{m.nom_matla}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">

                                        <div>
                                            <label className="block text-sm font-medium text-gray-600 mb-2">Date de
                                                début</label>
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
                                            <label className="block text-sm font-medium text-gray-600 mb-2">Date de
                                                fin</label>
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
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Matla
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Type
                                                Fsala
                                            </th>
                                            <th scope="col"
                                                className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Taille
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
                                                <td colSpan="9" className="px-6 py-12 text-center">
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
                                                <td colSpan="9" className="px-6 py-12 text-center text-gray-500">
                                                    <div className="flex flex-col items-center justify-center">
                                                        <FileText className="w-16 h-16 text-gray-300 mb-4"/>
                                                        <p className="text-xl font-medium mb-2">Aucun paiement
                                                            enregistré</p>
                                                        <p className="text-sm">Commencez par ajouter un nouveau
                                                            paiement</p>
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
                                                        <div className="text-sm text-gray-900">{p.nom_matla}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                    {p.fsala_type}
                                                </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">{p.taille}</div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-sm text-gray-900">{p.prix_par_piece} DA
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div
                                                            className="text-sm text-gray-900">{p.quantite_utilisee}</div>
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
                                                                onClick={() => handlePayClick(p)}
                                                                className="text-green-600 hover:text-green-900 p-2 rounded-lg hover:bg-green-50 transition-colors duration-200"
                                                                title="Payer"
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
                                                    productions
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
                                                    {payments.reduce((sum, p) => sum + parseInt(p.quantite_utilisee || 0), 0)}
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
                                            <h3 className="text-lg font-semibold text-gray-900">Confirmer la
                                                suppression</h3>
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
                    </div>
                </div>
            </main>

            {/* Modal de paiement */}
            <EmployeeYPaymentModal
                isOpen={showPaymentModal}
                onClose={() => {
                    setShowPaymentModal(false);
                    setSelectedEmployeeId(null);
                    setSelectedEmployeeName('');
                }}
                employeeId={selectedEmployeeId}
                employeeName={selectedEmployeeName}
            />
        </div>
    );
};

export default EmployeePayment;