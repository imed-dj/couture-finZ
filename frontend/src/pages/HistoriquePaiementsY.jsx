import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { FiArrowLeft, FiCalendar, FiFilter, FiX, FiDollarSign, FiSearch, FiTrendingUp, FiClock, FiFileText, FiCreditCard } from 'react-icons/fi';
import Sidebar from "../components/Sidebar";
import EmployeeYPaymentModal from "../components/EmployeeYPaymentModal";

function HistoriquePaiementsY() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const { employeeId } = useParams();
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [employeeName, setEmployeeName] = useState('');

    // État pour la modal de paiement
    const [showPaymentModal, setShowPaymentModal] = useState(false);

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
                const response = await axios.get(`http://localhost:5000/api/history-payments-Y?employee_id=${employeeId}`);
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

        // Moyenne des paiements
        const averageAmount = filteredPayments.length > 0 ? totalAmount / filteredPayments.length : 0;

        return {
            totalAmount,
            primeAmount,
            versementAmount,
            currentMonthAmount,
            currentMonthCount: currentMonthPayments.length,
            averageAmount,
            totalCount: filteredPayments.length
        };
    };

    const stats = calculateStats();

    // Fonction pour rafraîchir les données après un paiement
    const handlePaymentModalClose = () => {
        setShowPaymentModal(false);
        // Rafraîchir les données
        const fetchPayments = async () => {
            try {
                const response = await axios.get(`http://localhost:5000/api/history-payments-Y?employee_id=${employeeId}`);
                setPayments(response.data.payments || []);
                setFilteredPayments(response.data.payments || []);
            } catch (err) {
                console.error(err);
            }
        };
        fetchPayments();
    };

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-yellow-50 to-orange-50">
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed}/>

            {/* Contenu principal */}
            <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'ml-16' : 'ml-64'}`}>
                <div className="p-6">
                    <div className="max-w-7xl mx-auto">
                        {/* Header moderne avec gradient */}
                        <div className="bg-gradient-to-r from-yellow-600 via-orange-600 to-red-500 rounded-3xl p-8 mb-8 shadow-2xl relative overflow-hidden">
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
                                        <h1 className="text-3xl font-bold mb-1">Historique des Paiements</h1>
                                        <p className="text-yellow-100 opacity-90 text-lg">{employeeName}</p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-4">
                                    <button
                                        onClick={() => setShowPaymentModal(true)}
                                        className="flex items-center px-6 py-3 bg-white text-yellow-600 hover:bg-yellow-50 rounded-2xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
                                    >
                                        <FiCreditCard className="mr-2 w-5 h-5" />
                                        Payer
                                    </button>

                                    <button
                                        onClick={() => setShowFilters(!showFilters)}
                                        className={`flex items-center px-6 py-3 rounded-2xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 ${
                                            showFilters
                                                ? 'bg-white text-yellow-600'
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

                        {/* Cartes statistiques ultra-modernes - 5 cartes sur une ligne */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-10">
                            {/* Nombre de Paiements */}
                            <div className="group relative bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/5 to-yellow-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-xl shadow-md">
                                            <FiCalendar className="text-white text-xl" />
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Total Paiements</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{stats.totalCount}</p>
                                    <p className="text-yellow-500 text-xs font-medium">Transactions</p>
                                </div>
                            </div>

                            {/* Montant Total */}
                            <div className="group relative bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-green-400/5 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-green-400 to-green-500 rounded-xl shadow-md">
                                            <FiDollarSign className="text-white text-xl" />
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Montant Total</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{stats.totalAmount.toFixed(2)}</p>
                                    <p className="text-green-500 text-xs font-medium">DA</p>
                                </div>
                            </div>

                            {/* Prime */}
                            <div className="group relative bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-amber-400/5 to-amber-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-amber-400 to-amber-500 rounded-xl shadow-md">
                                            <FiTrendingUp className="text-white text-xl" />
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Prime</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{stats.primeAmount.toFixed(2)}</p>
                                    <p className="text-amber-500 text-xs font-medium">DA</p>
                                </div>
                            </div>

                            {/* Versement */}
                            <div className="group relative bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-blue-400/5 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-blue-400 to-blue-500 rounded-xl shadow-md">
                                            <FiClock className="text-white text-xl" />
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Versement</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{stats.versementAmount.toFixed(2)}</p>
                                    <p className="text-blue-500 text-xs font-medium">Total - Prime</p>
                                </div>
                            </div>

                            {/* Ce Mois */}
                            <div className="group relative bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 transform hover:scale-105 overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-orange-400/5 to-orange-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="p-3 bg-gradient-to-br from-orange-400 to-orange-500 rounded-xl shadow-md">
                                            <FiFileText className="text-white text-xl" />
                                        </div>
                                    </div>
                                    <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-1">Ce Mois</p>
                                    <p className="text-2xl font-bold text-gray-800 mb-1">{stats.currentMonthAmount.toFixed(2)}</p>
                                    <p className="text-orange-500 text-xs font-medium">{stats.currentMonthCount} paiements</p>
                                </div>
                            </div>
                        </div>

                        {/* Panel de filtres moderne (collapsible) */}
                        {showFilters && (
                            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-8 transform transition-all duration-300">
                                <h3 className="text-xl font-bold mb-6 flex items-center text-gray-800">
                                    <div className="p-2 bg-yellow-100 rounded-xl mr-3">
                                        <FiFilter className="text-yellow-600 text-lg" />
                                    </div>
                                    Filtrer les paiements
                                </h3>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {/* Barre de recherche */}
                                    <div className="lg:col-span-1">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                                            Recherche
                                        </label>
                                        <div className="relative">
                                            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                placeholder="Description ou montant..."
                                                className="pl-10 pr-4 py-3 border border-gray-200 rounded-xl w-full focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 bg-gray-50 focus:bg-white"
                                                value={searchQuery}
                                                onChange={(e) => setSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    {/* Type de filtre */}
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                                            Filtre par date
                                        </label>
                                        <select
                                            value={filterType}
                                            onChange={(e) => setFilterType(e.target.value)}
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 bg-gray-50 focus:bg-white"
                                        >
                                            <option value="all">Toutes les dates</option>
                                            <option value="specific">Date spécifique</option>
                                            <option value="range">Période</option>
                                        </select>
                                    </div>

                                    {/* Filtres conditionnels */}
                                    {filterType === 'specific' && (
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                                                Date spécifique
                                            </label>
                                            <input
                                                type="date"
                                                value={specificDate}
                                                onChange={(e) => setSpecificDate(e.target.value)}
                                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 bg-gray-50 focus:bg-white"
                                            />
                                        </div>
                                    )}

                                    {filterType === 'range' && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                                                    Date de début
                                                </label>
                                                <input
                                                    type="date"
                                                    value={startDate}
                                                    onChange={(e) => setStartDate(e.target.value)}
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 bg-gray-50 focus:bg-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                                                    Date de fin
                                                </label>
                                                <input
                                                    type="date"
                                                    value={endDate}
                                                    onChange={(e) => setEndDate(e.target.value)}
                                                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 transition-all duration-300 bg-gray-50 focus:bg-white"
                                                />
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Tableau moderne */}
                        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100">
                            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 via-yellow-50 to-orange-50">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                        <div className="p-2 bg-yellow-100 rounded-xl mr-3">
                                            <FiFileText className="text-yellow-600" />
                                        </div>
                                        Liste des paiements - Type Y
                                        {filteredPayments.length !== payments.length && (
                                            <span className="ml-3 px-3 py-1 bg-yellow-100 text-yellow-600 rounded-full text-sm font-semibold">
                                                {filteredPayments.length} sur {payments.length}
                                            </span>
                                        )}
                                    </h2>
                                </div>
                            </div>

                            {loading && (
                                <div className="p-12 text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-yellow-200 border-t-yellow-600 mx-auto mb-4"></div>
                                    <p className="text-gray-600 font-semibold">Chargement des paiements...</p>
                                </div>
                            )}

                            {error && (
                                <div className="p-6 m-6 bg-red-50 border border-red-200 rounded-xl">
                                    <div className="flex items-center">
                                        <div className="p-2 bg-red-100 rounded-lg mr-3">
                                            <FiX className="text-red-500" />
                                        </div>
                                        <p className="text-red-600 font-semibold">{error}</p>
                                    </div>
                                </div>
                            )}

                            {!loading && filteredPayments.length === 0 && (
                                <div className="p-12 text-center">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <FiFileText className="text-gray-400 text-2xl" />
                                    </div>
                                    <p className="text-gray-500 font-semibold">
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
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                                Montant
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                                Description
                                            </th>
                                            <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                                                Date
                                            </th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                        {filteredPayments.map((payment, index) => (
                                            <tr
                                                key={payment.id}
                                                className={`hover:bg-gradient-to-r hover:from-yellow-50 hover:to-orange-50 transition-all duration-300 ${
                                                    index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                                                }`}
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="p-2 bg-green-100 rounded-lg mr-3">
                                                            <FiDollarSign className="text-green-600" />
                                                        </div>
                                                        <span className="text-base font-bold text-green-600">
                                                            {parseFloat(payment.montant).toFixed(2)} DA
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-gray-900 font-medium line-clamp-2">
                                                        {payment.description || 'Aucune description'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="w-2 h-2 bg-yellow-500 rounded-full mr-3"></div>
                                                        <span className="text-sm font-semibold text-gray-900">
                                                            {new Date(payment.date_operation).toLocaleDateString('fr-FR', {
                                                                weekday: 'short',
                                                                year: 'numeric',
                                                                month: 'short',
                                                                day: 'numeric'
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

            {/* Modal de paiement */}
            <EmployeeYPaymentModal
                isOpen={showPaymentModal}
                onClose={handlePaymentModalClose}
                employeeId={employeeId}
                employeeName={employeeName}
            />
        </div>
    );
}

export default HistoriquePaiementsY;