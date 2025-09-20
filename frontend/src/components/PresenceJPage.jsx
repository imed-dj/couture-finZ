import React, { useEffect, useState } from 'react';
import { Users, Clock, CheckCircle, XCircle, Calendar, TrendingUp, Eye, EyeOff, Filter, Search, Zap, AlertTriangle, UserX } from 'lucide-react';
import axios from "axios";

// Mock API functions (replace with your actual API calls)
const API_BASE = 'http://localhost:5000/api';
const today = new Date().toISOString().split('T')[0];

function PresenceJPage() {
    const [employees, setEmployees] = useState([]);
    const [presentedToday, setPresentedToday] = useState([]);
    const [pendingEmployees, setPendingEmployees] = useState([]);
    const [retardedEmployees, setRetardedEmployees] = useState([]); // Nouveaux employés en retard

    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [showPresented, setShowPresented] = useState(true);
    const [animatingCards, setAnimatingCards] = useState(new Set());

    useEffect(() => {
        loadData();
        // Vérifier automatiquement les retards à la fin de la journée (ex: 18h)
        const checkRetardsInterval = setInterval(() => {
            checkAndCreateRetards();
        }, 60000 * 60); // Vérifier chaque heure

        return () => clearInterval(checkRetardsInterval);
    }, []);

    const loadData = async () => {
        setLoading(true);
        await Promise.all([
            fetchEmployees(),
            fetchPresencesToday(),
            fetchPendingEmployees(),
            fetchRetardedEmployees()
        ]);
        setLoading(false);
    };

    const fetchEmployees = async () => {
        try {
            const res = await axios.get(`${API_BASE}/employee-j?date=${today}`);
            setEmployees(res.data);
        } catch (error) {
            console.error('Erreur chargement employés:', error);
        }
    };

    const fetchPresencesToday = async () => {
        try {
            const res = await axios.get(`${API_BASE}/presences?date=${today}`);
            setPresentedToday(res.data);
        } catch (error) {
            console.error("Erreur chargement présences:", error);
        }
    };

    // Fonction pour récupérer les employés avec des pointages manqués
    const fetchPendingEmployees = async () => {
        try {
            // MODE TEST : Pour tester l'affichage, décommentez les lignes suivantes
            // et commentez le reste de la fonction

            // ***** DÉBUT MODE TEST - DÉCOMMENTEZ POUR TESTER *****
            /*
            const testPendingEmployees = [
                {
                    id: 1,
                    first_name: "Ahmed",
                    last_name: "Benali",
                    price_per_day: 5000,
                    days_worked: 10,
                    absences: 2,
                    missedDates: [
                        {
                            date: "2024-09-13",
                            dateFormatted: "vendredi 13 septembre"
                        },
                        {
                            date: "2024-09-12",
                            dateFormatted: "jeudi 12 septembre"
                        }
                    ]
                },
                {
                    id: 2,
                    first_name: "Fatima",
                    last_name: "Zahra",
                    price_per_day: 4500,
                    days_worked: 8,
                    absences: 1,
                    missedDates: [
                        {
                            date: "2024-09-13",
                            dateFormatted: "vendredi 13 septembre"
                        }
                    ]
                }
            ];
            setPendingEmployees(testPendingEmployees);
            return;
            */
            // ***** FIN MODE TEST *****

            // Récupérer tous les employés
            const allEmployeesRes = await axios.get(`${API_BASE}/employees`);
            const allEmployees = allEmployeesRes.data;

            // Récupérer toutes les présences des 7 derniers jours (exclut aujourd'hui)
            const pending = [];

            for (let employee of allEmployees) {
                const missedDates = [];

                // Vérifier les 7 derniers jours (sans aujourd'hui)
                for (let i = 1; i <= 7; i++) {
                    const checkDate = new Date();
                    checkDate.setDate(checkDate.getDate() - i);
                    const dateStr = checkDate.toISOString().split('T')[0];

                    // Ignorer les weekends (samedi = 6, dimanche = 0)
                    const dayOfWeek = checkDate.getDay();
                    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

                    // Vérifier si l'employé a été pointé ce jour-là
                    try {
                        const presenceRes = await axios.get(`${API_BASE}/presences?employee_id=${employee.id}&date=${dateStr}`);
                        if (!presenceRes.data || presenceRes.data.length === 0) {
                            missedDates.push({
                                date: dateStr,
                                dateFormatted: new Date(dateStr).toLocaleDateString('fr-FR', {
                                    weekday: 'long',
                                    day: 'numeric',
                                    month: 'long'
                                })
                            });
                        }
                    } catch (error) {
                        // Si erreur, considérer comme manqué
                        missedDates.push({
                            date: dateStr,
                            dateFormatted: new Date(dateStr).toLocaleDateString('fr-FR', {
                                weekday: 'long',
                                day: 'numeric',
                                month: 'long'
                            })
                        });
                    }
                }

                if (missedDates.length > 0) {
                    pending.push({
                        ...employee,
                        missedDates: missedDates
                    });
                }
            }

            setPendingEmployees(pending);
        } catch (error) {
            console.error("Erreur chargement employés en attente:", error);
        }
    };

    // NOUVELLE FONCTION: Récupérer les employés en retard
    const fetchRetardedEmployees = async () => {
        try {
            const res = await axios.get(`${API_BASE}/retards`);
            setRetardedEmployees(res.data);
        } catch (error) {
            console.error("Erreur chargement employés en retard:", error);
        }
    };

    // NOUVELLE FONCTION MODIFIÉE: Vérifier et créer les retards automatiquement
    const checkAndCreateRetards = async () => {
        try {
            setLoading(true);

            // Appeler l'endpoint spécifique du backend
            const response = await axios.post(`${API_BASE}/retards/check-and-create`);

            // Afficher le message de succès
            alert(response.data.message || "Vérification des retards terminée avec succès");

            // Recharger les données après vérification
            await fetchRetardedEmployees();
        } catch (error) {
            console.error("Erreur lors de la vérification des retards:", error);

            // Afficher le message d'erreur spécifique si disponible
            if (error.response && error.response.data && error.response.data.message) {
                alert(error.response.data.message);
            } else {
                alert("Une erreur s'est produite lors de la vérification des retards");
            }
        } finally {
            setLoading(false);
        }
    };

    // NOUVELLE FONCTION: Gérer les présences des employés en retard
    const handleRetardPresence = async (retardEmployee, buttonStatus) => {
        try {
            const statusMapping = {
                'full': 'full_day',
                'half': 'half_day',
                'absent': 'absent'
            };

            const dbStatus = statusMapping[buttonStatus];

            let updateField;
            let updateValue;

            // Récupérer les infos complètes de l'employé
            const empRes = await axios.get(`${API_BASE}/employee-j/${retardEmployee.employee_id}`);
            const employee = empRes.data;

            if (dbStatus === 'full_day') {
                updateField = 'days_worked';
                updateValue = employee.days_worked + 1;
            } else if (dbStatus === 'half_day') {
                updateField = 'days_worked';
                updateValue = employee.days_worked + 0.5;
            } else {
                updateField = 'absences';
                updateValue = employee.absences + 1;
            }

            // Update employee record
            await axios.put(`${API_BASE}/employee-j/${retardEmployee.employee_id}`, {
                [updateField]: updateValue
            });
            const retardDate = new Date(retardEmployee.date_retard);
            retardDate.setDate(retardDate.getDate() + 1);
            const localDateStr = retardDate.toISOString().slice(0, 10);
            // Create presence record avec note de retard
            await axios.post(`${API_BASE}/presences`, {
                employee_id: retardEmployee.employee_id,
                date:localDateStr,
                status: dbStatus,
                note: `Pointage en retard traité le ${today}`,
            });

            // Handle payment for present employees (full or half day)
            if (dbStatus === 'full_day' || dbStatus === 'half_day') {
                const dayMultiplier = dbStatus === 'full_day' ? 1 : 0.5;
                const amountToAdd = employee.price_per_day * dayMultiplier;

                try {
                    // Check if payment record exists for this employee
                    const existingPaymentRes = await axios.get(`${API_BASE}/employee-payments/${retardEmployee.employee_id}`);

                    if (existingPaymentRes.data && existingPaymentRes.data.length > 0) {
                        // Update existing payment record
                        const existingPayment = existingPaymentRes.data[0];
                        const newAmountDue = parseFloat(existingPayment.amount_due) + amountToAdd;

                        await axios.put(`${API_BASE}/employee-payments/${existingPayment.id}`, {
                            amount_due: newAmountDue,
                            date: today
                        });
                    } else {
                        // Create new payment record
                        await axios.post(`${API_BASE}/employee-payments`, {
                            employee_id: retardEmployee.employee_id,
                            date: today,
                            amount_due: amountToAdd,
                            amount_paid: 0.00,
                            note: 'Pointage en retard'
                        });
                    }
                } catch (paymentError) {
                    console.error("Erreur lors de la gestion du paiement:", paymentError);
                }
            }

            // Supprimer de la table retards après traitement
            // Note: Vous devrez ajouter une route DELETE dans votre backend
            try {
                await axios.delete(`${API_BASE}/retards/${retardEmployee.id}`);
            } catch (deleteError) {
                console.error("Erreur suppression retard:", deleteError);
            }

            // Recharger les données après modification
            await loadData();

        } catch (err) {
            console.error("Erreur lors de l'enregistrement de la présence en retard :", err);
        }
    };

    const handlePresence = async (employee, buttonStatus, specificDate = null) => {
        try {
            const statusMapping = {
                'full': 'full_day',
                'half': 'half_day',
                'absent': 'absent'
            };

            const dbStatus = statusMapping[buttonStatus];
            const dateToUse = specificDate || today;

            let updateField;
            let updateValue;

            if (dbStatus === 'full_day') {
                updateField = 'days_worked';
                updateValue = employee.days_worked + 1;
            } else if (dbStatus === 'half_day') {
                updateField = 'days_worked';
                updateValue = employee.days_worked + 0.5;
            } else {
                updateField = 'absences';
                updateValue = employee.absences + 1;
            }

            // Update employee record
            await axios.put(`${API_BASE}/employee-j/${employee.id}`, {
                [updateField]: updateValue
            });

            // Create presence record
            await axios.post(`${API_BASE}/presences`, {
                employee_id: employee.id,
                date: dateToUse,
                status: dbStatus,
                note: specificDate ? `Pointage en retard pour le ${specificDate}` : null,
            });

            // Handle payment for present employees (full or half day)
            if (dbStatus === 'full_day' || dbStatus === 'half_day') {
                const dayMultiplier = dbStatus === 'full_day' ? 1 : 0.5;
                const amountToAdd = employee.price_per_day * dayMultiplier;

                try {
                    // Check if payment record exists for this employee
                    const existingPaymentRes = await axios.get(`${API_BASE}/employee-payments/${employee.id}`);

                    if (existingPaymentRes.data && existingPaymentRes.data.length > 0) {
                        // Update existing payment record
                        const existingPayment = existingPaymentRes.data[0];
                        const newAmountDue = parseFloat(existingPayment.amount_due) + amountToAdd;

                        await axios.put(`${API_BASE}/employee-payments/${existingPayment.id}`, {
                            amount_due: newAmountDue,
                            date: today
                        });
                    } else {
                        // Create new payment record
                        await axios.post(`${API_BASE}/employee-payments`, {
                            employee_id: employee.id,
                            date: today,
                            amount_due: amountToAdd,
                            amount_paid: 0.00,
                            note: null
                        });
                    }
                } catch (paymentError) {
                    console.error("Erreur lors de la gestion du paiement:", paymentError);
                }
            }

            // Recharger les données après modification
            await loadData();

        } catch (err) {
            console.error("Erreur lors de l'enregistrement de la présence :", err);
        }
    };

    const getToday = () => {
        return new Date().toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    const getStatusLabel = (status) => {
        const labels = {
            'full_day': 'Journée complète',
            'half_day': 'Demi-journée',
            'absent': 'Absent'
        };
        return labels[status] || status;
    };

    const getStatusColor = (status) => {
        const colors = {
            'full_day': 'bg-gradient-to-r from-emerald-400 to-green-500',
            'half_day': 'bg-gradient-to-r from-amber-400 to-orange-500',
            'absent': 'bg-gradient-to-r from-red-400 to-rose-500'
        };
        return colors[status] || 'bg-gradient-to-r from-gray-400 to-gray-500';
    };

    const getStatusIcon = (status) => {
        switch(status) {
            case 'full_day': return <CheckCircle className="w-4 h-4" />;
            case 'half_day': return <Clock className="w-4 h-4" />;
            case 'absent': return <XCircle className="w-4 h-4" />;
            default: return null;
        }
    };

    const filteredEmployees = employees.filter(emp => {
        const matchesSearch = `${emp.first_name} ${emp.last_name}`.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    const filteredPendingEmployees = pendingEmployees.filter(emp => {
        const matchesSearch = `${emp.first_name} ${emp.last_name}`.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    const filteredRetardedEmployees = retardedEmployees.filter(emp => {
        const matchesSearch = `${emp.first_name || emp.prenom} ${emp.last_name || emp.nom}`.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesSearch;
    });

    const totalEmployees = employees.length + presentedToday.length + pendingEmployees.length;
    const presentEmployees = presentedToday.filter(emp => emp.status !== 'absent').length;
    const absentEmployees = presentedToday.filter(emp => emp.status === 'absent').length;
    const pendingCount = pendingEmployees.reduce((acc, emp) => acc + emp.missedDates.length, 0);
    const retardedCount = retardedEmployees.length;

    return (
        <div className="min-h-screen">
            <div className="relative z-10 p-6 max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="mb-8">
                    <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/20 p-8">
                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                            <div className="flex-1">
                                <div className="flex items-center gap-4 mb-2">
                                    <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-3 rounded-2xl shadow-lg">
                                        <Users className="w-8 h-8 text-white" />
                                    </div>
                                    <div>
                                        <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-blue-900 to-purple-900 bg-clip-text text-transparent">
                                            Pointage Employés
                                        </h1>
                                        <p className="text-gray-600 mt-1 capitalize">{getToday()}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Stats Cards */}
                            <div className="flex flex-wrap gap-4">
                                {retardedCount > 0 && (
                                    <div className="bg-gradient-to-r from-red-500 to-pink-600 p-4 rounded-2xl text-white shadow-lg transform hover:scale-105 transition-all duration-300">
                                        <div className="flex items-center gap-2">
                                            <UserX className="w-5 h-5" />
                                            <div>
                                                <div className="text-xs opacity-90">en attente</div>
                                                <div className="text-xl font-bold">{retardedCount}</div>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <div className="bg-gradient-to-r from-green-400 to-emerald-500 p-4 rounded-2xl text-white shadow-lg transform hover:scale-105 transition-all duration-300">
                                    <div className="flex items-center gap-2">
                                        <CheckCircle className="w-5 h-5" />
                                        <div>
                                            <div className="text-xs opacity-90">Présents</div>
                                            <div className="text-xl font-bold">{presentEmployees}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-gradient-to-r from-red-400 to-rose-500 p-4 rounded-2xl text-white shadow-lg transform hover:scale-105 transition-all duration-300">
                                    <div className="flex items-center gap-2">
                                        <XCircle className="w-5 h-5" />
                                        <div>
                                            <div className="text-xs opacity-90">Absents</div>
                                            <div className="text-xl font-bold">{absentEmployees}</div>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-gradient-to-r from-blue-400 to-indigo-500 p-4 rounded-2xl text-white shadow-lg transform hover:scale-105 transition-all duration-300">
                                    <div className="flex items-center gap-2">
                                        <Users className="w-5 h-5" />
                                        <div>
                                            <div className="text-xs opacity-90">Total</div>
                                            <div className="text-xl font-bold">{totalEmployees}</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="flex flex-col sm:flex-row gap-4 mt-6">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Rechercher un employé..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-white/50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 placeholder-gray-400"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={checkAndCreateRetards}
                                    disabled={loading}
                                    className="flex items-center gap-2 px-6 py-3 bg-red-500 text-white rounded-2xl hover:bg-red-600 transition-all duration-300 shadow-lg font-medium disabled:opacity-50"
                                >
                                    <UserX className="w-4 h-4" />
                                    {loading ? 'Vérification...' : 'Vérifier retards'}
                                </button>
                                <button
                                    onClick={() => setShowPresented(!showPresented)}
                                    className="flex items-center gap-2 px-6 py-3 bg-white/50 border border-gray-200 rounded-2xl hover:bg-white/80 transition-all duration-300 text-gray-700 font-medium"
                                >
                                    {showPresented ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    {showPresented ? 'Masquer pointés' : 'Afficher pointés'}
                                </button>
                                <button
                                    onClick={loadData}
                                    disabled={loading}
                                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-lg font-medium disabled:opacity-50"
                                >
                                    <Zap className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                    Rafraîchir
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* SECTION 0: Employés en retard (Table retards) */}
                {filteredRetardedEmployees.length > 0 && (
                    <div className="mb-8">
                        <div className="mb-6">
                            <div className="flex items-center gap-3">
                                <UserX className="w-6 h-6 text-red-500" />
                                <h2 className="text-2xl font-bold text-gray-800">
                                    Employés en attente
                                </h2>
                                <div className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                                    {retardedCount} employé{retardedCount > 1 ? 's' : ''}
                                </div>
                            </div>
                            <div className="h-1 w-32 bg-gradient-to-r from-red-500 to-pink-600 rounded-full mt-2"></div>
                        </div>

                        <div className="space-y-4">
                            {filteredRetardedEmployees.map((retardEmp, index) => (
                                <div
                                    key={retardEmp.id}
                                    className="flex items-center justify-between bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg border-2 border-red-200 px-6 py-4 transition-all duration-300 hover:shadow-xl"
                                >
                                    {/* Employee Info */}
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-red-400 to-pink-500 rounded-xl flex items-center justify-center text-white font-bold">
                                            {(retardEmp.first_name || retardEmp.prenom)[0]}{(retardEmp.last_name || retardEmp.nom)[0]}
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-800">
                                                {retardEmp.first_name || retardEmp.prenom} {retardEmp.last_name || retardEmp.nom}
                                            </h3>
                                            <div className="flex items-center gap-4 text-sm text-gray-600">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-4 h-4" />
                                                    Retard du {new Date(retardEmp.date_retard).toLocaleDateString('fr-FR')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action buttons */}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleRetardPresence(retardEmp, 'full')}
                                            disabled={animatingCards.has(retardEmp.id)}
                                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                        >
                                            Journée
                                        </button>
                                        <button
                                            onClick={() => handleRetardPresence(retardEmp, 'half')}
                                            disabled={animatingCards.has(retardEmp.id)}
                                            className="bg-orange-400 hover:bg-orange-500 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                        >
                                            Demi
                                        </button>
                                        <button
                                            onClick={() => handleRetardPresence(retardEmp, 'absent')}
                                            disabled={animatingCards.has(retardEmp.id)}
                                            className="bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                        >
                                            Absent
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* SECTION 1: Employés en retard (pointages manqués) */}
                {filteredPendingEmployees.length > 0 && (
                    <div className="mb-8">
                        <div className="mb-6">
                            <div className="flex items-center gap-3">
                                <AlertTriangle className="w-6 h-6 text-orange-500" />
                                <h2 className="text-2xl font-bold text-gray-800">
                                    Pointages en attente
                                </h2>
                                <div className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-medium">
                                    {pendingCount} jour{pendingCount > 1 ? 's' : ''} manqué{pendingCount > 1 ? 's' : ''}
                                </div>
                            </div>
                            <div className="h-1 w-32 bg-gradient-to-r from-orange-500 to-red-600 rounded-full mt-2"></div>
                        </div>

                        <div className="space-y-6">
                            {filteredPendingEmployees.map((emp, empIndex) => (
                                <div key={emp.id} className="bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg border-2 border-orange-200 p-6">
                                    {/* Info employé avec date de création */}
                                    <div className="flex items-center gap-4 mb-4">
                                        <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-red-500 rounded-xl flex items-center justify-center text-white font-bold">
                                            {emp.first_name[0]}{emp.last_name[0]}
                                        </div>
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold text-gray-800">
                                                {emp.first_name} {emp.last_name}
                                            </h3>
                                            <div className="flex items-center gap-4 text-sm text-gray-600">
                                                <span>{emp.price_per_day}DA/jour</span>
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="w-4 h-4" />
                                                    Embauché le {emp.createdAtFormatted}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-lg font-bold text-orange-600">
                                                {emp.missedDates.length} jour{emp.missedDates.length > 1 ? 's' : ''}
                                            </div>
                                            <div className="text-xs text-gray-500">manqué{emp.missedDates.length > 1 ? 's' : ''}</div>
                                        </div>
                                    </div>

                                    {/* Dates manquées avec numéro du jour */}
                                    <div className="space-y-3">
                                        {emp.missedDates.map((missedDate, dateIndex) => (
                                            <div
                                                key={dateIndex}
                                                className="flex items-center justify-between bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-2xl p-4"
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                                                        {missedDate.daysSinceCreation}
                                                    </div>
                                                    <div>
                                                        <div className="font-semibold text-gray-800 capitalize">
                                                            {missedDate.dateFormatted}
                                                        </div>
                                                        <div className="text-sm text-orange-600 font-medium">
                                                            Jour {missedDate.daysSinceCreation} • Non pointé
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Boutons d'action pour chaque date */}
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handlePresence(emp, 'full', missedDate.date)}
                                                        disabled={animatingCards.has(`${emp.id}-${missedDate.date}`)}
                                                        className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                                    >
                                                        Journée
                                                    </button>
                                                    <button
                                                        onClick={() => handlePresence(emp, 'half', missedDate.date)}
                                                        disabled={animatingCards.has(`${emp.id}-${missedDate.date}`)}
                                                        className="bg-orange-400 hover:bg-orange-500 text-white px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                                    >
                                                        Demi
                                                    </button>
                                                    <button
                                                        onClick={() => handlePresence(emp, 'absent', missedDate.date)}
                                                        disabled={animatingCards.has(`${emp.id}-${missedDate.date}`)}
                                                        className="bg-rose-500 hover:bg-rose-600 text-white px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                                    >
                                                        Absent
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* SECTION 2: Employés à pointer aujourd'hui */}
                {filteredEmployees.length > 0 && (
                    <div className="mb-8">
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                À pointer aujourd'hui
                            </h2>
                            <div className="h-1 w-24 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full"></div>
                        </div>

                        <div className="space-y-4">
                            {filteredEmployees.map((emp, index) => (
                                <div
                                    key={emp.id}
                                    className={`flex items-center justify-between bg-white/80 backdrop-blur-xl rounded-2xl shadow-md border border-gray-100 px-6 py-4 transition-all duration-300 hover:shadow-lg ${
                                        animatingCards.has(emp.id) ? 'animate-pulse opacity-50' : ''
                                    }`}
                                >
                                    {/* Employee Infos */}
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold">
                                            {emp.first_name[0]}{emp.last_name[0]}
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-bold text-gray-800">
                                                {emp.first_name} {emp.last_name}
                                            </h4>
                                            <p className="text-sm text-gray-600">{emp.price_per_day}DA/jour</p>
                                        </div>
                                    </div>

                                    {/* Action buttons */}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handlePresence(emp, 'full')}
                                            disabled={animatingCards.has(emp.id)}
                                            className="bg-emerald-500 hover:bg-emerald-600 text-white px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                        >
                                            Journée
                                        </button>
                                        <button
                                            onClick={() => handlePresence(emp, 'half')}
                                            disabled={animatingCards.has(emp.id)}
                                            className="bg-orange-400 hover:bg-orange-500 text-white px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                        >
                                            Demi
                                        </button>
                                        <button
                                            onClick={() => handlePresence(emp, 'absent')}
                                            disabled={animatingCards.has(emp.id)}
                                            className="bg-rose-500 hover:bg-rose-600 text-white px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 shadow-md hover:shadow-lg"
                                        >
                                            Absent
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* All Checked In Message */}
                {filteredEmployees.length === 0 && filteredPendingEmployees.length === 0 && filteredRetardedEmployees.length === 0 && (
                    <div className="text-center py-12">
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-3xl p-12 max-w-md mx-auto shadow-xl">
                            <div className="w-20 h-20 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                                <CheckCircle className="w-10 h-10 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-green-800 mb-2">Parfait !</h3>
                            <p className="text-green-700 font-medium">
                                Tous les employés sont à jour avec leurs pointages
                            </p>
                        </div>
                    </div>
                )}


                {/* SECTION 3: Already Checked In Today */}
                {presentedToday.length > 0 && showPresented && (
                    <div className="mb-8">
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">
                                Déjà pointés aujourd'hui
                            </h2>
                            <div className="h-1 w-32 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full"></div>
                        </div>

                        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-xl border border-white/20 overflow-hidden">
                            <div className="p-6">
                                <div className="space-y-4">
                                    {presentedToday.map((emp, index) => (
                                        <div
                                            key={`${emp.id || emp.employee_id}-${index}`}
                                            className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-2xl border border-gray-100 hover:shadow-lg transition-all duration-300 transform hover:scale-102"
                                            style={{
                                                animationDelay: `${index * 0.1}s`
                                            }}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-500 rounded-xl flex items-center justify-center text-white font-bold text-sm">
                                                    {emp.first_name[0]}{emp.last_name[0]}
                                                </div>
                                                <div>
                                                    <span className="font-bold text-gray-800 text-lg">
                                                        {emp.first_name} {emp.last_name}
                                                    </span>
                                                    <div className="text-sm text-gray-500 flex items-center gap-2">
                                                        <Calendar className="w-4 h-4" />
                                                        {new Date(emp.date).toLocaleDateString('fr-FR')}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className={`px-4 py-2 rounded-xl text-white font-medium shadow-lg flex items-center gap-2 ${getStatusColor(emp.status)}`}>
                                                {getStatusIcon(emp.status)}
                                                <span className="text-sm">{getStatusLabel(emp.status)}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default PresenceJPage;