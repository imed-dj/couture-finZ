import React, { useState, useEffect } from 'react';
import { X, DollarSign, CreditCard, Clock, User, Gift, Calendar, TrendingUp, RefreshCw, Zap } from 'lucide-react';
import PaymentModal from './PaymentModal';

const EmployeePaymentModal = ({ isOpen, onClose, employeeId, employeeName }) => {
    const [paymentSummary, setPaymentSummary] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [daysWorked, setDaysWorked] = useState(null);

    const [successMessage, setSuccessMessage] = useState('');
    const [paymentError, setPaymentError] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    // États pour la prime
    const [showPrimeModal, setShowPrimeModal] = useState(false);
    const [primeAmount, setPrimeAmount] = useState('');
    const [primeError, setPrimeError] = useState('');
    const [primeSuccess, setPrimeSuccess] = useState('');

    const API_BASE = 'http://localhost:5000/api';

    useEffect(() => {
        if (isOpen && employeeId) {
            fetchPaymentSummary();
            fetchEmployeeDaysWorked();
        }
    }, [isOpen, employeeId]);

    // Réinitialiser les messages quand la modal s'ouvre
    useEffect(() => {
        if (isOpen) {
            setSuccessMessage('');
            setPaymentError('');
            setPrimeError('');
            setPrimeSuccess('');
        }
    }, [isOpen]);

    const fetchEmployeeDaysWorked = async () => {
        try {
            const response = await fetch(`${API_BASE}/employee-j/${employeeId}`);
            const data = await response.json();
            console.log("🟡 API /employee-j response:", data);
            setDaysWorked(data.days_worked);
        } catch (err) {
            console.error("Erreur lors du chargement des jours travaillés", err);
        }
    };

    const fetchPaymentSummary = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`${API_BASE}/employee-summary/${employeeId}`);
            if (!response.ok) {
                throw new Error('Failed to fetch payment summary');
            }
            const data = await response.json();
            setPaymentSummary(data.data);
        } catch (err) {
            setError(err.message);
            console.error('Error fetching payment summary:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (remaining) => {
        if (remaining === 0) return 'text-green-700 bg-green-100 border-green-200';
        if (remaining > 0) return 'text-red-700 bg-red-100 border-red-200';
        return 'text-blue-700 bg-blue-100 border-blue-200';
    };

    const getDaysWorkedColor = (days) => {
        if (!days && days !== 0) return 'bg-gray-100 text-gray-700 border-gray-200';
        if (days >= 26) return 'bg-gradient-to-r from-green-500 to-emerald-500 text-white border-0 shadow-lg';
        if (days >= 20) return 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0 shadow-lg';
        if (days >= 15) return 'bg-gradient-to-r from-amber-500 to-yellow-500 text-white border-0 shadow-lg';
        return 'bg-gradient-to-r from-rose-500 to-red-500 text-white border-0 shadow-lg';
    };

    const getDaysWorkedText = (days) => {
        if (!days && days !== 0) return 'Chargement...';
        if (days >= 26) return 'Excellente présence';
        if (days >= 20) return 'Bonne présence';
        if (days >= 15) return 'Présence moyenne';
        return 'Faible présence';
    };

    const handlePaymentSubmit = async (employeeId, amount) => {
        try {
            const response = await fetch(`${API_BASE}/employee-payments/pay/${employeeId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ amount }),
            });

            const data = await response.json();

            if (!response.ok) throw new Error(data.message || "Erreur");

            const historyResponse = await fetch(`${API_BASE}/history-payments-j`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employee_id: employeeId,
                    montant: amount,
                    description: 'Paiement effectué',
                    date_operation: new Date().toISOString()
                }),
            });

            const historyData = await historyResponse.json();
            if (!historyResponse.ok) throw new Error(historyData.error || "Erreur lors de l'enregistrement dans l'historique");

            setSuccessMessage(data.message);
            setShowPaymentModal(false);
            fetchPaymentSummary();
        } catch (err) {
            setPaymentError(err.message);
        }
    };

    const handlePrimeSubmit = async () => {
        if (!primeAmount || parseFloat(primeAmount) <= 0) {
            setPrimeError('Veuillez saisir un montant de prime valide');
            return;
        }

        setPrimeError('');

        try {
            // D'abord récupérer les données actuelles de l'employé
            const getResponse = await fetch(`${API_BASE}/employee-payments/${employeeId}`);
            if (!getResponse.ok) {
                throw new Error("Impossible de récupérer les données de l'employé");
            }

            const responseData = await getResponse.json();
            // L'API retourne un array, donc on prend le premier élément
            const currentData = responseData[0];

            if (!currentData) {
                throw new Error("Aucune donnée trouvée pour cet employé");
            }

            const currentAmountDue = currentData.amount_due || 0;
            const newAmountDue = currentAmountDue + parseFloat(primeAmount);

            // Mettre à jour avec le nouvel amount_due via PUT
            const updateResponse = await fetch(`${API_BASE}/employee-payments/${currentData.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employee_id: currentData.employee_id,
                    date: new Date(currentData.date).toISOString().split('T')[0], // Format YYYY-MM-DD
                    amount_due: newAmountDue, // Ancien amount_due + prime
                    amount_paid: currentData.amount_paid,
                    note: currentData.note ?
                        `${currentData.note} | Prime: +${primeAmount} DA` :
                        `Prime ajoutée: +${primeAmount} DA`
                }),
            });

            const updateData = await updateResponse.json();

            if (!updateResponse.ok) {
                throw new Error(updateData.message || "Erreur lors de l'ajout de la prime");
            }

            // ✅ NOUVEAU: Ajouter l'entrée dans l'historique
            const historyResponse = await fetch(`${API_BASE}/history-payments-j`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employee_id: employeeId,
                    montant: parseFloat(primeAmount),
                    description: `Prime ajoutée: +${primeAmount} DA`,
                    date_operation: new Date().toISOString()
                }),
            });

            const historyData = await historyResponse.json();
            if (!historyResponse.ok) {
                throw new Error(historyData.error || "Erreur lors de l'enregistrement de la prime dans l'historique");
            }

            setPrimeSuccess(`Prime de ${primeAmount} DA ajoutée ! Nouveau total: ${newAmountDue} DA`);
            setPrimeAmount('');
            setShowPrimeModal(false);

            // Rafraîchir les données depuis la base
            fetchPaymentSummary();

            // Effacer le message de succès après 4 secondes
            setTimeout(() => setPrimeSuccess(''), 4000);

        } catch (err) {
            setPrimeError(err.message);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-y-auto relative">
                {/* Header avec dégradé */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white rounded-t-2xl p-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                                <User className="w-7 h-7" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold">
                                    Détails des Paiements
                                </h3>
                                <p className="text-blue-100">
                                    {employeeName || 'Employé'}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 bg-gray-50/50">
                    {/* Messages de succès */}
                    {successMessage && (
                        <div className="bg-green-50 border-l-4 border-green-500 rounded-lg p-4 mb-6 shadow-sm">
                            <p className="text-green-700 font-medium">{successMessage}</p>
                        </div>
                    )}

                    {primeSuccess && (
                        <div className="bg-green-50 border-l-4 border-green-500 rounded-lg p-4 mb-6 shadow-sm">
                            <p className="text-green-700 font-medium">{primeSuccess}</p>
                        </div>
                    )}

                    {/* Messages d'erreur */}
                    {(error || paymentError) && (
                        <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 mb-6 shadow-sm">
                            <p className="text-red-700 font-medium">
                                Erreur: {error || paymentError}
                            </p>
                        </div>
                    )}

                    {loading && (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                            <span className="text-gray-600 font-medium">Chargement des données...</span>
                        </div>
                    )}

                    {paymentSummary && !loading && (
                        <div className="space-y-6">
                            {/* Employee Info avec Jours travaillés */}
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                    <div>
                                        <h4 className="font-bold text-gray-900 text-xl mb-1">
                                            {paymentSummary.full_name}
                                        </h4>
                                        <p className="text-gray-500">ID: {employeeId}</p>
                                    </div>

                                    {/* Jours travaillés avec style coloré et plus grand */}
                                    <div className="flex flex-col items-end">
                                        <div className={`flex items-center gap-3 px-5 py-3 rounded-xl ${getDaysWorkedColor(daysWorked)}`}>
                                            <Calendar className="w-6 h-6" />
                                            <span className="font-bold text-2xl">{daysWorked ?? '...'}</span>
                                            <span className="text-sm font-medium">Jours</span>
                                        </div>
                                        <p className="text-xs font-medium text-gray-500 mt-2">
                                            {getDaysWorkedText(daysWorked)}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                                {/* Total Due */}
                                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                                            <DollarSign className="w-7 h-7" />
                                        </div>
                                        <div className="flex-1">
                                            <h5 className="font-semibold text-gray-600 text-sm uppercase tracking-wider">
                                                Total dû
                                            </h5>
                                            <p className="text-3xl font-bold text-gray-800 mt-1">
                                                {paymentSummary.total_due} <span className="text-lg">DA</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Total Paid */}
                                <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-green-100 rounded-xl text-green-600">
                                            <CreditCard className="w-7 h-7" />
                                        </div>
                                        <div className="flex-1">
                                            <h5 className="font-semibold text-gray-600 text-sm uppercase tracking-wider">
                                                Total payé
                                            </h5>
                                            <p className="text-3xl font-bold text-gray-800 mt-1">
                                                {paymentSummary.total_paid} <span className="text-lg">DA</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Remaining */}
                                <div className={`border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 ${getStatusColor(paymentSummary.remaining)}`}>
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 rounded-xl bg-opacity-20">
                                            <Clock className="w-7 h-7" />
                                        </div>
                                        <div className="flex-1">
                                            <h5 className="font-semibold text-sm uppercase tracking-wider">
                                                Restant à payer
                                            </h5>
                                            <p className="text-3xl font-bold mt-1">
                                                {paymentSummary.remaining} <span className="text-lg">DA</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="mt-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="font-medium text-gray-700">Progression du paiement</span>
                                    <span className="font-semibold text-blue-600">
                                        {paymentSummary.total_due > 0
                                            ? Math.round((paymentSummary.total_paid / paymentSummary.total_due) * 100)
                                            : 0
                                        }%
                                    </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-blue-500 to-blue-700 h-3 rounded-full transition-all duration-500 shadow-inner"
                                        style={{
                                            width: paymentSummary.total_due > 0
                                                ? `${Math.min((paymentSummary.total_paid / paymentSummary.total_due) * 100, 100)}%`
                                                : '0%'
                                        }}
                                    ></div>
                                </div>
                                <div className="flex justify-between text-xs text-gray-500 mt-2">
                                    <span>0%</span>
                                    <span>100%</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {paymentSummary && paymentSummary.total_due === 0 && (
                        <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-gray-300">
                            <div className="p-3 bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                                <Zap className="w-8 h-8 text-gray-400" />
                            </div>
                            <p className="text-gray-500 text-lg">
                                Aucun paiement enregistré pour cet employé.
                            </p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-wrap justify-end gap-3 p-6 border-t border-gray-200 bg-white rounded-b-2xl sticky bottom-0 shadow-lg">
                    <button
                        onClick={onClose}
                        className="px-5 py-2.5 text-gray-700 hover:bg-gray-100 rounded-xl transition-all duration-200 font-medium border border-gray-300"
                    >
                        Fermer
                    </button>
                    <button
                        onClick={fetchPaymentSummary}
                        disabled={loading}
                        className="px-5 py-2.5 bg-gray-600 text-white hover:bg-gray-700 rounded-xl transition-all duration-200 font-medium flex items-center gap-2"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        {loading ? 'Chargement...' : 'Actualiser'}
                    </button>
                    <button
                        onClick={() => setShowPrimeModal(true)}
                        className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700 rounded-xl transition-all duration-200 flex items-center gap-2 font-medium shadow-md hover:shadow-lg"
                    >
                        <Gift className="w-4 h-4" />
                        Ajouter Prime
                    </button>
                    <button
                        onClick={() => setShowPaymentModal(true)}
                        className="px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 rounded-xl transition-all duration-200 font-medium shadow-md hover:shadow-lg flex items-center gap-2"
                        disabled={paymentSummary?.total_due === 0}
                    >
                        <TrendingUp className="w-4 h-4" />
                        Effectuer un paiement
                    </button>
                </div>
            </div>

            {/* Modal pour ajouter une prime */}
            {showPrimeModal && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-60 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
                        <div className="flex items-center justify-between p-6 bg-gradient-to-r from-amber-500 to-orange-600 text-white">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                    <Gift className="w-6 h-6" />
                                </div>
                                <h3 className="text-xl font-bold">
                                    Ajouter une prime
                                </h3>
                            </div>
                            <button
                                onClick={() => setShowPrimeModal(false)}
                                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            {primeError && (
                                <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 mb-4">
                                    <p className="text-red-700 text-sm">{primeError}</p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Montant de la prime (DA)
                                </label>
                                <input
                                    type="number"
                                    value={primeAmount}
                                    onChange={(e) => setPrimeAmount(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200"
                                    placeholder="Ex: 5000"
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
                            <button
                                onClick={() => setShowPrimeModal(false)}
                                className="px-4 py-2.5 text-gray-700 hover:bg-gray-200 rounded-xl transition-all duration-200 font-medium border border-gray-300"
                            >
                                Annuler
                            </button>
                            <button
                                onClick={handlePrimeSubmit}
                                className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:from-amber-600 hover:to-orange-700 rounded-xl transition-all duration-200 flex items-center gap-2 font-medium shadow-md"
                            >
                                <Gift className="w-4 h-4" />
                                Confirmer la prime
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <PaymentModal
                isOpen={showPaymentModal}
                onClose={() => setShowPaymentModal(false)}
                onSubmit={handlePaymentSubmit}
                employeeId={employeeId}
            />
        </div>
    );
};

export default EmployeePaymentModal;