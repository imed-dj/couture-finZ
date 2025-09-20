import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiArrowLeft, FiCalendar, FiFilter, FiX, FiDollarSign, FiSearch, FiTrendingUp, FiClock, FiFileText, FiRefreshCcw, FiUsers } from 'react-icons/fi';
import Sidebar from "../components/Sidebar";

function HistoriqueCompletPaiementsH() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // États pour les filtres
    const [filterType, setFilterType] = useState('all');
    const [specificDate, setSpecificDate] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`http://localhost:5000/api/history-payments-H/all`);
            setPayments(response.data.payments || []);
            setFilteredPayments(response.data.payments || []);
        } catch (err) {
            console.error(err);
            setError('Impossible de récupérer l\'historique des paiements.');
        } finally {
            setLoading(false);
        }
    };

    // Appliquer les filtres automatiquement quand les critères changent
    useEffect(() => {
        applyFilters();
    }, [filterType, specificDate, startDate, endDate, searchQuery, payments]);

    // Appliquer les filtres
    const applyFilters = () => {
        let filtered = [...payments];

        // Filtre par recherche (nom de l'employé, description ou montant)
        if (searchQuery) {
            filtered = filtered.filter(p =>
                `${p.first_name} ${p.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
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

    // Calculer les statistiques avec séparation des primes
    const calculateStats = () => {
        // Total des paiements
        const totalAmount = filteredPayments.reduce((sum, payment) => sum + parseFloat(payment.montant), 0);

        // Calculer les primes (description contient "prime")
        const primePayments = filteredPayments.filter(p =>
            p.description && p.description.toLowerCase().includes('prime')
        );
        const primeAmount = primePayments.reduce((sum, payment) => sum + parseFloat(payment.montant), 0);

        // Versements (total - primes)
        const versementAmount = totalAmount - primeAmount;

        // Ce mois (hors prime)
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const currentMonthPayments = filteredPayments.filter(p => {
            const paymentDate = new Date(p.date_operation);
            const isPrime = p.description && p.description.toLowerCase().includes('prime');
            return paymentDate.getMonth() === currentMonth &&
                paymentDate.getFullYear() === currentYear &&
                !isPrime;
        });

        const currentMonthAmount = currentMonthPayments.reduce((sum, p) => sum + parseFloat(p.montant), 0);

        return {
            totalAmount,
            primeAmount,
            versementAmount,
            currentMonthAmount,
            currentMonthCount: currentMonthPayments.length
        };
    };

    const stats = calculateStats();

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-purple-50 to-pink-50">
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed}/>

            {/* Contenu principal */}
            <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'ml-16' : 'ml-64'}`}>
                <div className="p-6">
                    <div className="max-w-7xl mx-auto">
                        {/* Header moderne avec gradient */}
                        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-500 rounded-3xl p-8 mb-8 shadow-2xl relative overflow-hidden">
                            {/* Effet de brillance */}
                            <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-20"></div>

                            <div className="relative z-10 flex items-center justify-between">
                                <div className="flex items-center space-x-6">
                                    <Link
                                        to="/employees"
                                        className="flex items-center px-6 py-3 bg-white/20 hover:bg-white/30 text-white rounded-2xl transition-all duration-300 backdrop-blur-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                                    >
                                        <FiArrowLeft className="mr-2 w-5 h-5" /> Retour
                                    </Link>
                                    <div className="text-white">
                                        <h1 className="text-3xl font-bold mb-1">Historique Complet</h1>
                                        <p className="text-purple-100 opacity-90 text-lg">Présences et paiements des employés</p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-4">
                                    <button
                                        onClick={fetchPayments}
                                        className="flex items-center px-6 py-3 bg-white text-purple-600 hover:bg-purple-50 rounded-2xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                                    >
                                        <FiRefreshCcw className="mr-2 w-5 h-5" />
                                        Rafraîchir
                                    </button>

                                    <button
                                        onClick={() => setShowFilters(!showFilters)}
                                        className={`flex items-center px-6 py-3 rounded-2xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 ${
                                            showFilters
                                                ? 'bg-white text-purple-600'
                                                : 'bg-white/20 hover:bg-white/30 text-white backdrop-blur-lg'
                                        }`}
                                    >
                                        <FiFilter className="mr-2 w-5 h-5" />
                                        Filtres
                                    </button>

                                    {(filterType !== 'all' || specificDate || startDate || endDate || searchQuery) && (
                                        <button
                                            onClick={resetFilters}
                                            className="flex items-center px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-2xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                                        >
                                            <FiX className="mr-2 w-5 h-5" />
                                            Réinitialiser
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Cartes statistiques ultra-modernes - 5 sur une ligne */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-10">
                            {/* Nombre de Paiements */}
                            <div className="group relative bg-white rounded-3xl p-6 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/5 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-blue-400 to-blue-500 rounded-2xl shadow-lg">
                                            <FiCalendar className="text-white text-xl" />
                                        </div>
                                        <div className="text-right">
                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Nombre de Paiements</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{filteredPayments.length}</p>
                                    <p className="text-blue-500 text-xs font-medium">Transactions totales</p>
                                </div>
                            </div>

                            {/* Montant Total */}
                            <div className="group relative bg-white rounded-3xl p-6 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-green-400/5 to-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl shadow-lg">
                                            <FiDollarSign className="text-white text-xl" />
                                        </div>
                                        <div className="text-right">
                                            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Montant Total</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{stats.totalAmount.toFixed(2)}</p>
                                    <p className="text-green-500 text-xs font-medium">DA</p>
                                </div>
                            </div>

                            {/* Prime */}
                            <div className="group relative bg-white rounded-3xl p-6 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-purple-400/5 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-purple-400 to-purple-500 rounded-2xl shadow-lg">
                                            <FiTrendingUp className="text-white text-xl" />
                                        </div>
                                        <div className="text-right">
                                            <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Prime</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{stats.primeAmount.toFixed(2)}</p>
                                    <p className="text-purple-500 text-xs font-medium">DA</p>
                                </div>
                            </div>

                            {/* Versement */}
                            <div className="group relative bg-white rounded-3xl p-6 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-400/5 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-indigo-400 to-indigo-500 rounded-2xl shadow-lg">
                                            <FiClock className="text-white text-xl" />
                                        </div>
                                        <div className="text-right">
                                            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse"></div>
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Versement</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{stats.versementAmount.toFixed(2)}</p>
                                    <p className="text-indigo-500 text-xs font-medium">Total - Prime</p>
                                </div>
                            </div>

                            {/* Ce Mois (hors prime) */}
                            <div className="group relative bg-white rounded-3xl p-6 shadow-xl border border-gray-100 hover:shadow-2xl transition-all duration-500 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-orange-400/5 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-orange-400 to-orange-500 rounded-2xl shadow-lg">
                                            <FiClock className="text-white text-xl" />
                                        </div>
                                        <div className="text-right">
                                            <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Ce Mois (hors prime)</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{stats.currentMonthAmount.toFixed(2)}</p>
                                    <p className="text-orange-500 text-xs font-medium">{stats.currentMonthCount} paiements</p>
                                </div>
                            </div>
                        </div>

                        {/* Panel de filtres moderne (collapsible) */}
                        {showFilters && (
                            <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 mb-8 transform transition-all duration-300 animate-slideDown">
                                <h3 className="text-2xl font-bold mb-8 flex items-center text-gray-800">
                                    <div className="p-3 bg-purple-100 rounded-2xl mr-4">
                                        <FiFilter className="text-purple-600 text-xl" />
                                    </div>
                                    Filtrer les paiements
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                                    {/* Barre de recherche */}
                                    <div className="lg:col-span-1">
                                        <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                                            Recherche
                                        </label>
                                        <div className="relative">
                                            <FiSearch className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg" />
                                            <input
                                                type="text"
                                                placeholder="Nom, description ou montant..."
                                                className="pl-12 pr-4 py-4 border border-gray-200 rounded-2xl w-full focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 bg-gray-50 focus:bg-white shadow-sm"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* Type de filtre */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                                            Filtre par date
                                        </label>
                                        <select
                                            value={filterType}
                                            onChange={(e) => setFilterType(e.target.value)}
                                            className="w-full px-4 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 bg-gray-50 focus:bg-white shadow-sm"
                                        >
                                            <option value="all">Toutes les dates</option>
                                            <option value="specific">Date spécifique</option>
                                            <option value="range">Période</option>
                                        </select>
                                    </div>

                                    {/* Filtres conditionnels */}
                                    {filterType === 'specific' && (
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                                                Date spécifique
                                            </label>
                                            <input
                                                type="date"
                                                value={specificDate}
                                                onChange={(e) => setSpecificDate(e.target.value)}
                                                className="w-full px-4 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 bg-gray-50 focus:bg-white shadow-sm"
                                            />
                                        </div>
                                    )}

                                    {filterType === 'range' && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                                                    Date de début
                                                </label>
                                                <input
                                                    type="date"
                                                    value={startDate}
                                                    onChange={(e) => setStartDate(e.target.value)}
                                                    className="w-full px-4 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 bg-gray-50 focus:bg-white shadow-sm"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">
                                                    Date de fin
                                                </label>
                                                <input
                                                    type="date"
                                                    value={endDate}
                                                    onChange={(e) => setEndDate(e.target.value)}
                                                    className="w-full px-4 py-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 bg-gray-50 focus:bg-white shadow-sm"
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Tableau moderne */}
                        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
                            <div className="px-8 py-6 border-b border-gray-200 bg-gradient-to-r from-gray-50 via-purple-50 to-pink-50">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                                        <div className="p-3 bg-purple-100 rounded-2xl mr-4">
                                            <FiUsers className="text-purple-600 text-xl" />
                                        </div>
                                        Historique des paiements - Type H
                                        {filteredPayments.length !== payments.length && (
                                            <span className="ml-4 px-4 py-2 bg-purple-100 text-purple-600 rounded-full text-sm font-semibold">
                                                {filteredPayments.length} sur {payments.length}
                                            </span>
                                        )}
                                    </h2>
                                </div>
                            </div>

                            {loading && (
                                <div className="p-16 text-center">
                                    <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 border-t-purple-600 mx-auto mb-6"></div>
                                    <p className="text-gray-600 font-semibold text-lg">Chargement des paiements...</p>
                                </div>
                            )}

                            {error && (
                                <div className="p-8 m-8 bg-red-50 border border-red-200 rounded-2xl">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-red-100 rounded-lg mr-4">
                                            <FiX className="text-red-500 text-lg" />
                                        </div>
                                        <p className="text-red-600 font-semibold">{error}</p>
                                    </div>
                                </div>
                            )}

                            {!loading && filteredPayments.length === 0 && (
                                <div className="p-16 text-center">
                                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                        <FiFileText className="text-gray-400 text-3xl" />
                                    </div>
                                    <p className="text-gray-500 font-semibold text-xl">
                                        {payments.length === 0
                                            ? 'Aucun paiement trouvé'
                                            : 'Aucun paiement ne correspond à vos filtres'}
                                    </p>
                                </div>
                            )}

                            {!loading && filteredPayments.length > 0 && (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-8 py-5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                                Date
                                            </th>
                                            <th className="px-8 py-5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                                Employé
                                            </th>
                                            <th className="px-8 py-5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                                Montant
                                            </th>
                                            <th className="px-8 py-5 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                                Description
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredPayments.map((payment, index) => (
                                            <tr
                                                key={payment.id}
                                                className={`hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 transition-all duration-300 ${
                                                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                                                }`}
                                            >
                                                <td className="px-8 py-6 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="w-3 h-3 bg-blue-500 rounded-full mr-4 shadow-sm"></div>
                                                        <span className="text-base font-semibold text-gray-900">
                                                            {new Date(payment.date_operation).toLocaleDateString('fr-FR', {
                                                                weekday: 'short',
                                                                year: 'numeric',
                                                                month: 'short',
                                                                day: 'numeric'
                                                            })}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center">
                                                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center text-white font-bold text-sm mr-4 shadow-sm">
                                                            {payment.first_name?.charAt(0).toUpperCase()}{payment.last_name?.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="text-base font-semibold text-gray-900">
                                                                {payment.first_name} {payment.last_name}
                                                            </p>
                                                            <p className="text-sm text-gray-500">ID: {payment.employee_id}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className={`p-3 ${payment.description?.toLowerCase().includes('prime') ? 'bg-purple-100' : 'bg-green-100'} rounded-2xl mr-4 shadow-sm`}>
                                                            <FiDollarSign className={`${payment.description?.toLowerCase().includes('prime') ? 'text-purple-600' : 'text-green-600'} text-lg`} />
                                                        </div>
                                                        <span className={`text-lg font-bold ${payment.description?.toLowerCase().includes('prime') ? 'text-purple-600' : 'text-green-600'}`}>
                                                            {parseFloat(payment.montant).toFixed(2)} DA
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${
                                                        payment.description?.toLowerCase().includes('prime')
                                                            ? 'bg-purple-100 text-purple-800'
                                                            : 'bg-green-100 text-green-800'
                                                    }`}>
                                                        {payment.description || 'Aucune description'}
                                                    </span>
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

export default HistoriqueCompletPaiementsH;