import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    Users,
    Calendar,
    CheckCircle,
    XCircle,
    Clock,
    Search,
    Zap,
    Eye,
    EyeOff,
    ArrowLeft,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    CreditCard,
    DollarSign,
    FileText,
    Filter,
    X,
    TrendingUp
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import EmployeePaymentModal from '../components/EmployeePaymentModal';

const API_BASE = 'http://localhost:5000/api';

const getStatusLabel = (status) => {
    const labels = {
        full_day: 'Journée complète',
        half_day: 'Demi-journée',
        absent: 'Absent'
    };
    return labels[status] || status;
};

const getStatusColor = (status) => {
    const colors = {
        full_day: 'bg-gradient-to-r from-emerald-400 to-green-500',
        half_day: 'bg-gradient-to-r from-amber-400 to-orange-500',
        absent: 'bg-gradient-to-r from-red-400 to-rose-500'
    };
    return colors[status] || 'bg-gradient-to-r from-gray-400 to-gray-500';
};

const getStatusIcon = (status) => {
    switch (status) {
        case 'full_day': return <CheckCircle className="w-4 h-4" />;
        case 'half_day': return <Clock className="w-4 h-4" />;
        case 'absent': return <XCircle className="w-4 h-4" />;
        default: return null;
    }
};

function HistoriquePresence() {
    const navigate = useNavigate();
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [activeTab, setActiveTab] = useState('presences'); // 'presences' or 'payments'

    // États pour les présences
    const [presences, setPresences] = useState([]);
    const [filteredPresences, setFilteredPresences] = useState([]);
    const [dateFilter, setDateFilter] = useState('');
    const [employeeFilter, setEmployeeFilter] = useState('');
    const [showPresentOnly, setShowPresentOnly] = useState(false);
    const [sortField, setSortField] = useState('date');
    const [sortDirection, setSortDirection] = useState('desc');
    const [loadingPresences, setLoadingPresences] = useState(false);

    // États pour les paiements
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [paymentEmployeeFilter, setPaymentEmployeeFilter] = useState('');
    const [paymentDateFilter, setPaymentDateFilter] = useState('');
    const [paymentTypeFilter, setPaymentTypeFilter] = useState('all');
    const [paymentStartDate, setPaymentStartDate] = useState('');
    const [paymentEndDate, setPaymentEndDate] = useState('');
    const [showPaymentFilters, setShowPaymentFilters] = useState(false);
    const [loadingPayments, setLoadingPayments] = useState(false);
    const [paymentSortField, setPaymentSortField] = useState('date_operation');
    const [paymentSortDirection, setPaymentSortDirection] = useState('desc');

    // États pour le modal de paiement
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    useEffect(() => {
        if (activeTab === 'presences') {
            fetchPresences();
        } else {
            fetchPayments();
        }
    }, [activeTab]);

    const fetchPresences = async () => {
        setLoadingPresences(true);
        try {
            const res = await axios.get(`${API_BASE}/presences/all`);
            const data = res.data?.presences || [];
            setPresences(data);
            setFilteredPresences(data);
        } catch (err) {
            console.error('Erreur fetch presences:', err);
            setPresences([]);
            setFilteredPresences([]);
        } finally {
            setLoadingPresences(false);
        }
    };

    const fetchPayments = async () => {
        setLoadingPayments(true);
        try {
            const res = await axios.get(`${API_BASE}/history-payments-J/all`);
            const data = res.data?.payments || [];
            setPayments(data);
            setFilteredPayments(data);
        } catch (err) {
            console.error('Erreur fetch payments:', err);
            setPayments([]);
            setFilteredPayments([]);
        } finally {
            setLoadingPayments(false);
        }
    };

    const toUtcDateString = (dateStr) => {
        if (!dateStr) return '';
        if (typeof dateStr !== 'string') {
            const d = new Date(dateStr);
            if (!isNaN(d.getTime())) {
                const y = d.getUTCFullYear();
                const m = String(d.getUTCMonth() + 1).padStart(2, '0');
                const day = String(d.getUTCDate()).padStart(2, '0');
                return `${y}-${m}-${day}`;
            }
            return '';
        }
        if (dateStr.includes('T')) return dateStr.split('T')[0];
        const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (match) return `${match[1]}-${match[2]}-${match[3]}`;
        const parsed = new Date(dateStr);
        if (!isNaN(parsed.getTime())) {
            const y = parsed.getUTCFullYear();
            const m = String(parsed.getUTCMonth() + 1).padStart(2, '0');
            const day = String(parsed.getUTCDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;
        }
        return '';
    };

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const handlePaymentSort = (field) => {
        if (paymentSortField === field) {
            setPaymentSortDirection(paymentSortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setPaymentSortField(field);
            setPaymentSortDirection('asc');
        }
    };

    const getSortIcon = (field) => {
        if (sortField !== field) return <ArrowUpDown className="w-4 h-4" />;
        return sortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
    };

    const getPaymentSortIcon = (field) => {
        if (paymentSortField !== field) return <ArrowUpDown className="w-4 h-4" />;
        return paymentSortDirection === 'asc' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />;
    };

    useEffect(() => {
        if (activeTab === 'presences') {
            let filtered = [...presences];

            if (dateFilter) {
                filtered = filtered.filter(p => {
                    const pDate = toUtcDateString(p.date);
                    return pDate === dateFilter;
                });
            }

            if (employeeFilter) {
                const q = employeeFilter.toLowerCase();
                filtered = filtered.filter(p =>
                    (p.first_name || '').toLowerCase().includes(q) ||
                    (p.last_name || '').toLowerCase().includes(q)
                );
            }

            if (showPresentOnly) {
                filtered = filtered.filter(p => p.status !== 'absent');
            }

            filtered.sort((a, b) => {
                let aValue, bValue;

                switch (sortField) {
                    case 'date':
                        aValue = toUtcDateString(a.date);
                        bValue = toUtcDateString(b.date);
                        break;
                    case 'employee':
                        aValue = `${a.first_name || ''} ${a.last_name || ''}`.toLowerCase();
                        bValue = `${b.first_name || ''} ${b.last_name || ''}`.toLowerCase();
                        break;
                    case 'status':
                        aValue = a.status || '';
                        bValue = b.status || '';
                        break;
                    default:
                        aValue = a[sortField] || '';
                        bValue = b[sortField] || '';
                }

                if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
                if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
                return 0;
            });

            setFilteredPresences(filtered);
        }
    }, [dateFilter, employeeFilter, presences, showPresentOnly, sortField, sortDirection, activeTab]);

    useEffect(() => {
        if (activeTab === 'payments') {
            let filtered = [...payments];

            if (paymentEmployeeFilter) {
                const q = paymentEmployeeFilter.toLowerCase();
                filtered = filtered.filter(p =>
                    (p.first_name || '').toLowerCase().includes(q) ||
                    (p.last_name || '').toLowerCase().includes(q)
                );
            }

            if (paymentDateFilter) {
                filtered = filtered.filter(p => {
                    const pDate = toUtcDateString(p.date_operation);
                    return pDate === paymentDateFilter;
                });
            }

            if (paymentTypeFilter === 'specific' && paymentDateFilter) {
                filtered = filtered.filter(p => {
                    const paymentDate = toUtcDateString(p.date_operation);
                    return paymentDate === paymentDateFilter;
                });
            } else if (paymentTypeFilter === 'range' && paymentStartDate && paymentEndDate) {
                filtered = filtered.filter(p => {
                    const paymentDate = toUtcDateString(p.date_operation);
                    return paymentDate >= paymentStartDate && paymentDate <= paymentEndDate;
                });
            }

            filtered.sort((a, b) => {
                let aValue, bValue;

                switch (paymentSortField) {
                    case 'date_operation':
                        aValue = toUtcDateString(a.date_operation);
                        bValue = toUtcDateString(b.date_operation);
                        break;
                    case 'employee':
                        aValue = `${a.first_name || ''} ${a.last_name || ''}`.toLowerCase();
                        bValue = `${b.first_name || ''} ${b.last_name || ''}`.toLowerCase();
                        break;
                    case 'montant':
                        aValue = parseFloat(a.montant) || 0;
                        bValue = parseFloat(b.montant) || 0;
                        break;
                    default:
                        aValue = a[paymentSortField] || '';
                        bValue = b[paymentSortField] || '';
                }

                if (aValue < bValue) return paymentSortDirection === 'asc' ? -1 : 1;
                if (aValue > bValue) return paymentSortDirection === 'asc' ? 1 : -1;
                return 0;
            });

            setFilteredPayments(filtered);
        }
    }, [
        paymentEmployeeFilter,
        paymentDateFilter,
        paymentTypeFilter,
        paymentStartDate,
        paymentEndDate,
        payments,
        paymentSortField,
        paymentSortDirection,
        activeTab
    ]);

    const resetPaymentFilters = () => {
        setPaymentEmployeeFilter('');
        setPaymentDateFilter('');
        setPaymentTypeFilter('all');
        setPaymentStartDate('');
        setPaymentEndDate('');
    };

    const resetPresenceFilters = () => {
        setDateFilter('');
        setEmployeeFilter('');
        setShowPresentOnly(false);
    };

    const openPaymentModal = (employee) => {
        setSelectedEmployee(employee);
        setShowPaymentModal(true);
    };

    // Stats pour les présences
    const uniqueEmployees = new Set(presences.map(p => p.employee_id)).size;
    const presentCount = presences.filter(p => p.status !== 'absent').length;
    const absentCount = presences.filter(p => p.status === 'absent').length;

    // Stats pour les paiements
    const totalPayments = filteredPayments.reduce((sum, p) => sum + parseFloat(p.montant || 0), 0);
    const averagePayment = filteredPayments.length > 0 ? totalPayments / filteredPayments.length : 0;

    const getMonthlyPaymentStats = () => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const currentMonthPayments = filteredPayments.filter(p => {
            const paymentDate = new Date(p.date_operation);
            return paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear;
        });

        return {
            count: currentMonthPayments.length,
            total: currentMonthPayments.reduce((sum, p) => sum + parseFloat(p.montant || 0), 0)
        };
    };

    const monthlyPaymentStats = getMonthlyPaymentStats();
    const getPrimeStats = () => {
        const primePayments = filteredPayments.filter(p =>
            (p.description || '').toLowerCase().includes('prime')
        );
        return {
            count: primePayments.length,
            total: primePayments.reduce((sum, p) => sum + parseFloat(p.montant || 0), 0)
        };
    };

    const getVersementStats = () => {
        const versementPayments = filteredPayments.filter(p =>
            (p.description || '').toLowerCase().includes('paiement effectué')
        );
        return {
            count: versementPayments.length,
            total: versementPayments.reduce((sum, p) => sum + parseFloat(p.montant || 0), 0)
        };
    };

    const getMonthlyPaymentStatsWithoutPrime = () => {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const currentMonthPayments = filteredPayments.filter(p => {
            const paymentDate = new Date(p.date_operation);
            const isCurrentMonth = paymentDate.getMonth() === currentMonth && paymentDate.getFullYear() === currentYear;
            const isNotPrime = !(p.description || '').toLowerCase().includes('prime');
            return isCurrentMonth && isNotPrime;
        });

        return {
            count: currentMonthPayments.length,
            total: currentMonthPayments.reduce((sum, p) => sum + parseFloat(p.montant || 0), 0)
        };
    };

// Stats calculées
    const totalePayments = filteredPayments.reduce((sum, p) => sum + parseFloat(p.montant || 0), 0);
    const primeStats = getPrimeStats();
    const versementStats = getVersementStats();
    const monthlyPaymentStatsWithoutPrime = getMonthlyPaymentStatsWithoutPrime();

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar */}
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

            {/* Main Content */}
            <main
                className={`flex-1 overflow-y-auto transition-all duration-300 ${
                    isCollapsed ? 'ml-16 lg:ml-20' : 'ml-64 lg:ml-72'
                }`}
            >
                <div className="min-h-screen">
                    <div className="relative z-10 p-6 max-w-7xl mx-auto">
                        {/* Header */}
                        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8 mb-8">
                            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => navigate(-1)}
                                        aria-label="Retour"
                                        className="mr-2 p-2 rounded-full bg-white/60 border border-gray-200 hover:bg-white transition"
                                    >
                                        <ArrowLeft className="w-5 h-5 text-gray-700" />
                                    </button>

                                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-2xl shadow-lg">
                                        <Users className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
                                            Historique Complet
                                        </h1>
                                        <p className="text-gray-600 mt-1">Présences et paiements des employés</p>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div className="flex bg-gray-100 p-1 rounded-xl">
                                    <button
                                        onClick={() => setActiveTab('presences')}
                                        className={`px-6 py-2 rounded-xl transition-all duration-300 ${
                                            activeTab === 'presences'
                                                ? 'bg-white shadow-md'
                                                : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                    >
                                        Présences
                                    </button>
                                    <button
                                        onClick={() => setActiveTab('payments')}
                                        className={`px-6 py-2 rounded-xl transition-all duration-300 ${
                                            activeTab === 'payments'
                                                ? 'bg-white shadow-md'
                                                : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                    >
                                        Paiements
                                    </button>
                                </div>
                            </div>

                            {/* Controls selon l'onglet actif */}
                            {activeTab === 'presences' ? (
                                <div className="flex flex-col sm:flex-row gap-4 mt-6">
                                    <div className="relative flex-1">
                                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Rechercher par nom..."
                                            value={employeeFilter}
                                            onChange={(e) => setEmployeeFilter(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-white/50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 placeholder-gray-400"
                                        />
                                    </div>

                                    <input
                                        type="date"
                                        value={dateFilter}
                                        onChange={(e) => setDateFilter(e.target.value)}
                                        className="border px-3 py-2 rounded-2xl bg-white/50"
                                    />

                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => setShowPresentOnly(prev => !prev)}
                                            className="flex items-center gap-2 px-4 py-2 bg-white/50 border border-gray-200 rounded-2xl hover:bg-white/80 transition-all duration-300"
                                        >
                                            {showPresentOnly ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                            {showPresentOnly ? 'Afficher tous' : 'Présents uniquement'}
                                        </button>

                                        <button
                                            onClick={fetchPresences}
                                            disabled={loadingPresences}
                                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg disabled:opacity-50"
                                        >
                                            <Zap className={`w-4 h-4 ${loadingPresences ? 'animate-spin' : ''}`} />
                                            Rafraîchir
                                        </button>

                                        <button
                                            onClick={resetPresenceFilters}
                                            className="px-4 py-2 bg-red-500 text-white rounded-2xl hover:bg-red-600 transition"
                                        >
                                            Réinitialiser
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col sm:flex-row gap-4 mt-6">
                                    <div className="relative flex-1">
                                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Rechercher par nom..."
                                            value={paymentEmployeeFilter}
                                            onChange={(e) => setPaymentEmployeeFilter(e.target.value)}
                                            className="w-full pl-12 pr-4 py-3 bg-white/50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-300 placeholder-gray-400"
                                        />
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => setShowPaymentFilters(!showPaymentFilters)}
                                            className="flex items-center gap-2 px-4 py-2 bg-white/50 border border-gray-200 rounded-2xl hover:bg-white/80 transition-all duration-300"
                                        >
                                            <Filter className="w-4 h-4" />
                                            Filtres
                                        </button>

                                        <button
                                            onClick={fetchPayments}
                                            disabled={loadingPayments}
                                            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg disabled:opacity-50"
                                        >
                                            <Zap className={`w-4 h-4 ${loadingPayments ? 'animate-spin' : ''}`} />
                                            Rafraîchir
                                        </button>

                                        <button
                                            onClick={resetPaymentFilters}
                                            className="px-4 py-2 bg-red-500 text-white rounded-2xl hover:bg-red-600 transition"
                                        >
                                            Réinitialiser
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Filtres avancés pour les paiements */}
                            {activeTab === 'payments' && showPaymentFilters && (
                                <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="font-medium">Filtres avancés</h3>
                                        <button onClick={() => setShowPaymentFilters(false)}>
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Type de filtre</label>
                                            <select
                                                value={paymentTypeFilter}
                                                onChange={(e) => setPaymentTypeFilter(e.target.value)}
                                                className="w-full px-3 py-2 border rounded-lg"
                                            >
                                                <option value="all">Toutes les dates</option>
                                                <option value="specific">Date spécifique</option>
                                                <option value="range">Période</option>
                                            </select>
                                        </div>

                                        {paymentTypeFilter === 'specific' && (
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Date spécifique</label>
                                                <input
                                                    type="date"
                                                    value={paymentDateFilter}
                                                    onChange={(e) => setPaymentDateFilter(e.target.value)}
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                />
                                            </div>
                                        )}

                                        {paymentTypeFilter === 'range' && (
                                            <>
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Date de début</label>
                                                    <input
                                                        type="date"
                                                        value={paymentStartDate}
                                                        onChange={(e) => setPaymentStartDate(e.target.value)}
                                                        className="w-full px-3 py-2 border rounded-lg"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium mb-1">Date de fin</label>
                                                    <input
                                                        type="date"
                                                        value={paymentEndDate}
                                                        onChange={(e) => setPaymentEndDate(e.target.value)}
                                                        className="w-full px-3 py-2 border rounded-lg"
                                                    />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Cartes statistiques pour les paiements */}
                        {activeTab === 'payments' && (
                            // JSX des cartes statistiques à remplacer
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
                                {/* Nombre de paiements */}
                                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-500 text-sm font-medium">Nombre de Paiements</p>
                                            <p className="text-2xl font-bold text-gray-800">{filteredPayments.length}</p>
                                        </div>
                                        <div className="p-3 bg-blue-100 rounded-xl">
                                            <Calendar className="text-blue-600 text-xl" />
                                        </div>
                                    </div>
                                </div>

                                {/* Montant total */}
                                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-500 text-sm font-medium">Montant Total</p>
                                            <p className="text-2xl font-bold text-green-600">{totalPayments.toFixed(2)} DA</p>
                                        </div>
                                        <div className="p-3 bg-green-100 rounded-xl">
                                            <DollarSign className="text-green-600 text-xl" />
                                        </div>
                                    </div>
                                </div>

                                {/* Prime */}
                                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-500 text-sm font-medium">Prime</p>
                                            <p className="text-2xl font-bold text-purple-600">{primeStats.total.toFixed(2)} DA</p>
                                            <p className="text-xs text-gray-400">{primeStats.count} paiement{primeStats.count > 1 ? 's' : ''}</p>
                                        </div>
                                        <div className="p-3 bg-purple-100 rounded-xl">
                                            <TrendingUp className="text-purple-600 text-xl" />
                                        </div>
                                    </div>
                                </div>

                                {/* Versement */}
                                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-500 text-sm font-medium">Versement</p>
                                            <p className="text-2xl font-bold text-indigo-600">{versementStats.total.toFixed(2)} DA</p>
                                            <p className="text-xs text-gray-400">{versementStats.count} paiement{versementStats.count > 1 ? 's' : ''}</p>
                                        </div>
                                        <div className="p-3 bg-indigo-100 rounded-xl">
                                            <CreditCard className="text-indigo-600 text-xl" />
                                        </div>
                                    </div>
                                </div>

                                {/* Ce mois (sans prime) */}
                                <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-6">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-gray-500 text-sm font-medium">Ce Mois (hors prime)</p>
                                            <p className="text-2xl font-bold text-orange-600">{monthlyPaymentStatsWithoutPrime.total.toFixed(2)} DA</p>
                                            <p className="text-xs text-gray-400">{monthlyPaymentStatsWithoutPrime.count} paiement{monthlyPaymentStatsWithoutPrime.count > 1 ? 's' : ''}</p>
                                        </div>
                                        <div className="p-3 bg-orange-100 rounded-xl">
                                            <Clock className="text-orange-600 text-xl" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Tableau selon l'onglet actif */}
                        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 overflow-hidden">
                            {activeTab === 'presences' ? (
                                <>
                                    {filteredPresences.length === 0 ? (
                                        <div className="text-center py-12">
                                            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-3xl p-12 max-w-md mx-auto">
                                                <div className="w-20 h-20 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                                                    <Users className="w-10 h-10 text-white" />
                                                </div>
                                                <h3 className="text-2xl font-bold text-gray-800 mb-2">Aucune présence</h3>
                                                <p className="text-gray-700 font-medium">Aucun enregistrement correspondant aux filtres.</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full">
                                                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                                                <tr>
                                                    <th
                                                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                                        onClick={() => handleSort('date')}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Calendar className="w-4 h-4" />
                                                            Date
                                                            {getSortIcon('date')}
                                                        </div>
                                                    </th>

                                                    <th
                                                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                                        onClick={() => handleSort('employee')}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Users className="w-4 h-4" />
                                                            Employé
                                                            {getSortIcon('employee')}
                                                        </div>
                                                    </th>

                                                    <th
                                                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                                        onClick={() => handleSort('status')}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <CheckCircle className="w-4 h-4" />
                                                            Statut
                                                            {getSortIcon('status')}
                                                        </div>
                                                    </th>
                                                    <th
                                                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                                        onClick={() => handleSort('status')}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <CheckCircle className="w-4 h-4" />
                                                            action
                                                            {getSortIcon('statut')}
                                                        </div>
                                                    </th>
                                                </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-100">
                                                {filteredPresences.map((presence, index) => (
                                                    <tr
                                                        key={`${presence.presence_id}-${index}`}
                                                        className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200"
                                                    >
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                                                <span className="text-sm font-medium text-gray-900">
                                                                    {toUtcDateString(presence.date)}
                                                                </span>
                                                            </div>
                                                        </td>

                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg">
                                                                    {((presence.first_name || '')[0] || '') + ((presence.last_name || '')[0] || '')}
                                                                </div>
                                                                <div>
                                                                    <div className="text-sm font-bold text-gray-900">
                                                                        {presence.first_name} {presence.last_name}
                                                                    </div>
                                                                    <div className="text-xs text-gray-500">
                                                                        ID: {presence.employee_id}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white font-medium shadow-lg ${getStatusColor(presence.status)}`}>
                                                                {getStatusIcon(presence.status)}
                                                                <span className="text-sm">{getStatusLabel(presence.status)}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <button
                                                                onClick={() => openPaymentModal({
                                                                    id: presence.employee_id,
                                                                    name: `${presence.first_name} ${presence.last_name}`
                                                                })}
                                                                className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
                                                            >
                                                                Payer
                                                            </button>
                                                        </td>

                                                    </tr>
                                                ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {filteredPresences.length > 0 && (
                                        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-3 border-t border-gray-200">
                                            <p className="text-sm text-gray-600 text-center">
                                                Affichage de <span className="font-semibold">{filteredPresences.length}</span> enregistrement{filteredPresences.length > 1 ? 's' : ''}
                                                {presences.length !== filteredPresences.length && (
                                                    <span> sur <span className="font-semibold">{presences.length}</span> au total</span>
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <>
                                    {filteredPayments.length === 0 ? (
                                        <div className="text-center py-12">
                                            <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-3xl p-12 max-w-md mx-auto">
                                                <div className="w-20 h-20 bg-gradient-to-r from-gray-400 to-gray-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                                                    <CreditCard className="w-10 h-10 text-white" />
                                                </div>
                                                <h3 className="text-2xl font-bold text-gray-800 mb-2">Aucun paiement</h3>
                                                <p className="text-gray-700 font-medium">Aucun enregistrement correspondant aux filtres.</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="min-w-full">
                                                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                                                <tr>
                                                    <th
                                                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                                        onClick={() => handlePaymentSort('date_operation')}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Calendar className="w-4 h-4" />
                                                            Date
                                                            {getPaymentSortIcon('date_operation')}
                                                        </div>
                                                    </th>

                                                    <th
                                                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                                        onClick={() => handlePaymentSort('employee')}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <Users className="w-4 h-4" />
                                                            Employé
                                                            {getPaymentSortIcon('employee')}
                                                        </div>
                                                    </th>

                                                    <th
                                                        className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                                                        onClick={() => handlePaymentSort('montant')}
                                                    >
                                                        <div className="flex items-center gap-2">
                                                            <DollarSign className="w-4 h-4" />
                                                            Montant
                                                            {getPaymentSortIcon('montant')}
                                                        </div>
                                                    </th>

                                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                        <div className="flex items-center gap-2">
                                                            <FileText className="w-4 h-4" />
                                                            Description
                                                        </div>
                                                    </th>

                                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                                                        Actions
                                                    </th>
                                                </tr>
                                                </thead>
                                                <tbody className="bg-white divide-y divide-gray-100">
                                                {filteredPayments.map((payment, index) => (
                                                    <tr
                                                        key={`${payment.id}-${index}`}
                                                        className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200"
                                                    >
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-2">
                                                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                                                <span className="text-sm font-medium text-gray-900">
                                                                    {toUtcDateString(payment.date_operation)}
                                                                </span>
                                                            </div>
                                                        </td>

                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg">
                                                                    {((payment.first_name || '')[0] || '') + ((payment.last_name || '')[0] || '')}
                                                                </div>
                                                                <div>
                                                                    <div className="text-sm font-bold text-gray-900">
                                                                        {payment.first_name} {payment.last_name}
                                                                    </div>
                                                                    <div className="text-xs text-gray-500">
                                                                        ID: {payment.employee_id}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </td>

                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-100 text-green-700 font-medium shadow-lg">
                                                                <DollarSign className="w-4 h-4" />
                                                                <span className="text-sm font-bold">{parseFloat(payment.montant || 0).toFixed(2)} DA</span>
                                                            </div>
                                                        </td>

                                                        <td className="px-6 py-4">
                                                            <span className="text-sm text-gray-900">
                                                                {payment.description || 'Aucune description'}
                                                            </span>
                                                        </td>

                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <button
                                                                onClick={() => openPaymentModal({
                                                                    id: payment.employee_id,
                                                                    name: `${payment.first_name} ${payment.last_name}`
                                                                })}
                                                                className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition"
                                                            >
                                                                Payer
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                    {filteredPayments.length > 0 && (
                                        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-6 py-3 border-t border-gray-200">
                                            <p className="text-sm text-gray-600 text-center">
                                                Affichage de <span className="font-semibold">{filteredPayments.length}</span> enregistrement{filteredPayments.length > 1 ? 's' : ''}
                                                {payments.length !== filteredPayments.length && (
                                                    <span> sur <span className="font-semibold">{payments.length}</span> au total</span>
                                                )}
                                            </p>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal de paiement */}
            {showPaymentModal && selectedEmployee && (
                <EmployeePaymentModal
                    isOpen={showPaymentModal}
                    onClose={() => setShowPaymentModal(false)}
                    employeeId={selectedEmployee.id}
                    employeeName={selectedEmployee.name}
                />
            )}
        </div>
    );
}

export default HistoriquePresence;