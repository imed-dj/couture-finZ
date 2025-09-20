import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FiArrowLeft, FiCalendar, FiFilter, FiX, FiDollarSign, FiSearch, FiTrendingUp, FiClock, FiFileText } from 'react-icons/fi';
import Sidebar from "../components/Sidebar";

function HistoriquePaiements() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const { employeeId } = useParams();
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [employeeName, setEmployeeName] = useState('');

    // États pour les filtres
    const [filterType, setFilterType] = useState('all');
    const [specificDate, setSpecificDate] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/history-payments-J?employee_id=${employeeId}`);
                setPayments(response.data.payments || []);
                setFilteredPayments(response.data.payments || []);
                setEmployeeName(response.data.employee_name || 'Employé');
            } catch (err) {
                console.error(err);
                setError('Impossible de récupérer les paiements.');
            } finally {
                setLoading(false);
            }
        };

        fetchPayments();
    }, [employeeId]);

    // Appliquer les filtres automatiquement quand les critères changent
    useEffect(() => {
        applyFilters();
    }, [filterType, specificDate, startDate, endDate, searchQuery, payments]);

    // Appliquer les filtres
    const applyFilters = () => {
        let filtered = [...payments];

        // Filtre par recherche
        if (searchQuery) {
            filtered = filtered.filter(p =>
                p.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.montant?.toString().includes(searchQuery)
            );
        }

        // Filtre par date
        if (filterType === 'specific' && specificDate) {
            filtered = filtered.filter(p => {
                const paymentDate = new Date(p.date_operation).toISOString().split('T')[0];
                return paymentDate === specificDate;
            });
        } else if (filterType === 'range' && startDate && endDate) {
            filtered = filtered.filter(p => {
                const paymentDate = new Date(p.date_operation).toISOString().split('T')[0];
                return paymentDate >= startDate && paymentDate <= endDate;
            });
        }

        setFilteredPayments(filtered);
    };

    // Réinitialiser les filtres
    const resetFilters = () => {
        setFilterType('all');
        setSpecificDate('');
        setStartDate('');
        setEndDate('');
        setSearchQuery('');
        setShowFilters(false);
    };

    // Calculer le total des paiements filtrés
    const totalAmount = filteredPayments.reduce((sum, payment) => sum + parseFloat(payment.montant), 0);
    const averageAmount = filteredPayments.length > 0 ? totalAmount / filteredPayments.length : 0;

    // Calculer les statistiques mensuelles
    const getMonthlyStats = () => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const currentMonthPayments = filteredPayments.filter(p => {
            const paymentDate = new Date(p.date_operation);
            return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear;
        });

        return {
            count: currentMonthPayments.length,
            total: currentMonthPayments.reduce((sum, p) => sum + parseFloat(p.montant), 0)
        };
    };

    const monthlyStats = getMonthlyStats();

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed}/>

            {/* Contenu principal */}
            <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'ml-16' : 'ml-64'}`}>
                <div className="p-6">
                    <div className="max-w-7xl mx-auto">
                        {/* Header moderne avec gradient */}
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 mb-8 shadow-xl">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <Link
                                        to="/employees"
                                        className="flex items-center px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg transition-all duration-300 backdrop-blur-sm font-medium"
                                    >
                                        <FiArrowLeft className="mr-2" /> Retour
                                    </Link>
                                    <div className="text-white">
                                        <h1 className="text-2xl font-bold">Historique des Paiements</h1>
                                        <p className="text-blue-100 opacity-90">{employeeName}</p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-3">
                                    <button
                                        onClick={() => setShowFilters(!showFilters)}
                                        className={`flex items-center px-4 py-2 rounded-lg transition-all duration-300 font-medium ${
                                            showFilters
                                                ? 'bg-white text-blue-600 shadow-lg'
                                                : 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-sm'
                                        }`}
                                    >
                                        <FiFilter className="mr-2" />
                                        Filtres
                                    </button>

                                    {(filterType !== 'all' || specificDate || startDate || endDate || searchQuery) && (
                                        <button
                                            onClick={resetFilters}
                                            className="flex items-center px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-all duration-300 font-medium shadow-lg"
                                        >
                                            <FiX className="mr-2" />
                                            Réinitialiser
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Cartes statistiques modernes */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium">Total Paiements</p>
                                        <p className="text-2xl font-bold text-gray-800">{filteredPayments.length}</p>
                                    </div>
                                    <div className="p-3 bg-blue-100 rounded-xl">
                                        <FiCalendar className="text-blue-600 text-xl" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium">Montant Total</p>
                                        <p className="text-2xl font-bold text-green-600">{totalAmount.toFixed(2)} DA</p>
                                    </div>
                                    <div className="p-3 bg-green-100 rounded-xl">
                                        <FiDollarSign className="text-green-600 text-xl" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium">Moyenne</p>
                                        <p className="text-2xl font-bold text-purple-600">{averageAmount.toFixed(2)} DA</p>
                                    </div>
                                    <div className="p-3 bg-purple-100 rounded-xl">
                                        <FiTrendingUp className="text-purple-600 text-xl" />
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium">Ce Mois</p>
                                        <p className="text-2xl font-bold text-orange-600">{monthlyStats.total.toFixed(2)} DA</p>
                                        <p className="text-xs text-gray-400">{monthlyStats.count} paiements</p>
                                    </div>
                                    <div className="p-3 bg-orange-100 rounded-xl">
                                        <FiClock className="text-orange-600 text-xl" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Panel de filtres moderne (collapsible) */}
                        {showFilters && (
                            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-8 transform transition-all duration-300">
                                <h3 className="text-lg font-semibold mb-6 flex items-center text-gray-800">
                                    <FiFilter className="mr-3 text-blue-500" />
                                    Filtrer les paiements
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {/* Barre de recherche */}
                                    <div className="lg:col-span-1">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Recherche
                                        </label>
                                        <div className="relative">
                                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                placeholder="Description ou montant..."
                                                className="pl-10 pr-4 py-3 border border-gray-200 rounded-xl w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* Type de filtre */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Filtre par date
                                        </label>
                                        <select
                                            value={filterType}
                                            onChange={(e) => setFilterType(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                        >
                                            <option value="all">Toutes les dates</option>
                                            <option value="specific">Date spécifique</option>
                                            <option value="range">Période</option>
                                        </select>
                                    </div>

                                    {/* Filtres conditionnels */}
                                    {filterType === 'specific' && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Date spécifique
                                            </label>
                                            <input
                                                type="date"
                                                value={specificDate}
                                                onChange={(e) => setSpecificDate(e.target.value)}
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                            />
                                        </div>
                                    )}

                                    {filterType === 'range' && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Date de début
                                                </label>
                                                <input
                                                    type="date"
                                                    value={startDate}
                                                    onChange={(e) => setStartDate(e.target.value)}
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Date de fin
                                                </label>
                                                <input
                                                    type="date"
                                                    value={endDate}
                                                    onChange={(e) => setEndDate(e.target.value)}
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Tableau moderne */}
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                                        <FiFileText className="mr-3 text-blue-500" />
                                        Liste des paiements
                                        {filteredPayments.length !== payments.length && (
                                            <span className="ml-3 px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                                                {filteredPayments.length} sur {payments.length}
                                            </span>
                                        )}
                                    </h2>
                                </div>
                            </div>

                            {loading && (
                                <div className="p-12 text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
                                    <p className="text-gray-600 font-medium">Chargement des paiements...</p>
                                </div>
                            )}

                            {error && (
                                <div className="p-6 m-6 bg-red-50 border border-red-200 rounded-xl">
                                    <div className="flex items-center">
                                        <FiX className="text-red-500 mr-3" />
                                        <p className="text-red-600 font-medium">{error}</p>
                                    </div>
                                </div>
                            )}

                            {!loading && filteredPayments.length === 0 && (
                                <div className="p-12 text-center">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <FiFileText className="text-gray-400 text-2xl" />
                                    </div>
                                    <p className="text-gray-500 font-medium text-lg">
                                        {payments.length === 0
                                            ? 'Aucun paiement trouvé pour cet employé'
                                            : 'Aucun paiement ne correspond à vos filtres'}
                                    </p>
                                </div>
                            )}

                            {!loading && filteredPayments.length > 0 && (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                Date
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                Montant
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                Description
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                                                Heure
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredPayments.map((payment, index) => (
                                            <tr
                                                key={payment.id}
                                                className={`hover:bg-blue-50 transition-colors duration-300 ${
                                                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                                                }`}
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-medium text-gray-900">
                                                                {new Date(payment.date_operation).toLocaleDateString('fr-FR', {
                                                                    weekday: 'short',
                                                                    year: 'numeric',
                                                                    month: 'short',
                                                                    day: 'numeric'
                                                                })}
                                                            </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="p-1 bg-green-100 rounded-md mr-3">
                                                            <FiDollarSign className="text-green-600 text-sm" />
                                                        </div>
                                                        <span className="text-sm font-bold text-green-600">
                                                                {parseFloat(payment.montant).toFixed(2)} DA
                                                            </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                        <span className="text-sm text-gray-900 line-clamp-2">
                                                            {payment.description || 'Aucune description'}
                                                        </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <FiClock className="text-gray-400 mr-2 text-sm" />
                                                        <span className="text-sm text-gray-600">
                                                                {new Date(payment.date_operation).toLocaleTimeString('fr-FR', {
                                                                    hour: '2-digit',
                                                                    minute: '2-digit'
                                                                })}
                                                            </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default HistoriquePaiements;