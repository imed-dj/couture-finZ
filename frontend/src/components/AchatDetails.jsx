import React from 'react';
import {
    FaCalendarAlt,
    FaTruck,
    FaMoneyBillWave,
    FaCheck,
    FaExclamationTriangle,
    FaTimes,
    FaEdit,
    FaPrint,
    FaDownload,
    FaBoxes,
    FaPercentage
} from 'react-icons/fa';
import { GiRolledCloth, GiBasketballBall } from 'react-icons/gi';

export default function AchatDetails({ achat, onMarkPaid, onUpdate, onPrint, onExport, produits = [] }) {
    if (!achat) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-xl shadow-lg border border-gray-200">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full flex items-center justify-center mb-6">
                    <FaBoxes className="text-3xl text-blue-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">Aucun achat sélectionné</h3>
                <p className="text-gray-500 max-w-md text-lg">
                    Sélectionnez un achat dans la liste pour afficher les détails complets
                </p>
            </div>
        );
    }

    const { id, date_achat, adresse_fournisseur, etat_paiement, montant_paye, prix_total } = achat.achat || {};
    const items = achat.items || [];

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        if (isNaN(date.getTime())) return '-';
        return date.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    const formatMoney = (value) => {
        const num = parseFloat(value);
        if (isNaN(num)) return '0,00 DA';
        return new Intl.NumberFormat('fr-DZ', {
            style: 'decimal',
            minimumFractionDigits: 2
        }).format(num) + ' DA';
    };

    const getPaymentStatus = () => {
        switch (etat_paiement) {
            case 'payé':
                return {
                    icon: <FaCheck className="text-green-600" />,
                    text: 'Payé intégralement',
                    bg: 'bg-green-50',
                    textColor: 'text-green-700',
                    progressColor: 'bg-green-500',
                    badgeColor: 'bg-green-100 text-green-800'
                };
            case 'versé partiellement':
                return {
                    icon: <FaExclamationTriangle className="text-yellow-600" />,
                    text: 'Versement partiel',
                    bg: 'bg-yellow-50',
                    textColor: 'text-yellow-700',
                    progressColor: 'bg-yellow-500',
                    badgeColor: 'bg-yellow-100 text-yellow-800'
                };
            default:
                return {
                    icon: <FaTimes className="text-red-600" />,
                    text: 'Non payé',
                    bg: 'bg-red-50',
                    textColor: 'text-red-700',
                    progressColor: 'bg-red-500',
                    badgeColor: 'bg-red-100 text-red-800'
                };
        }
    };

    const paymentStatus = getPaymentStatus();
    const remainingAmount = prix_total - montant_paye;
    const paymentPercentage = prix_total > 0 ? Math.min(100, (montant_paye / prix_total) * 100) : 0;

    const getProductName = (productId) => {
        const product = produits.find(p => p.id === productId);
        return product ? product.nom : `Produit #${productId}`;
    };

    const getTypeIcon = (type) => {
        switch (type) {
            case 'rouleau':
                return <GiRolledCloth className="text-blue-600" />;
            case 'balle':
                return <GiBasketballBall className="text-indigo-600" />;
            default:
                return <FaBoxes className="text-gray-500" />;
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-6 flex justify-between items-center">
                <div className="flex items-center space-x-4">
                    <div className="p-3 bg-white bg-opacity-20 rounded-lg">
                        <FaBoxes className="text-xl text-white" />
                    </div>
                    <div>
                        <h2 className="font-bold text-white text-2xl">Commande #{id}</h2>
                        <div className="flex items-center text-white text-opacity-90 space-x-2">
                            <FaCalendarAlt />
                            <span>{formatDate(date_achat)}</span>
                        </div>
                    </div>
                </div>
                <div className="flex space-x-2">
                    {onPrint && (
                        <button
                            onClick={() => onPrint(id)}
                            className="p-3 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-200"
                            title="Imprimer"
                        >
                            <FaPrint className="text-lg" />
                        </button>
                    )}
                    {onExport && (
                        <button
                            onClick={() => onExport(id)}
                            className="p-3 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-200"
                            title="Exporter"
                        >
                            <FaDownload className="text-lg" />
                        </button>
                    )}
                    {onUpdate && (
                        <button
                            onClick={() => onUpdate(achat.achat.id)}
                            className="p-3 text-white hover:bg-white hover:bg-opacity-20 rounded-lg transition-all duration-200"
                            title="Modifier"
                        >
                            <FaEdit className="text-lg" />
                        </button>
                    )}
                </div>
            </div>

            {/* Main Content */}
            <div className="p-8 space-y-8">
                {/* Info Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Order Info */}
                    <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
                        <h3 className="font-semibold text-gray-800 text-lg mb-5 flex items-center space-x-3">
                            <div className="p-2.5 bg-blue-100 rounded-lg text-blue-600">
                                <FaTruck className="text-xl" />
                            </div>
                            <span>Informations fournisseur</span>
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between py-3 border-b border-gray-100">
                                <span className="text-gray-600">Fournisseur</span>
                                <span className="font-medium text-gray-800">{adresse_fournisseur || '-'}</span>
                            </div>
                            <div className="flex justify-between py-3 border-b border-gray-100">
                                <span className="text-gray-600">ID Commande</span>
                                <span className="font-medium text-gray-800">#{id}</span>
                            </div>
                            <div className="flex justify-between py-3">
                                <span className="text-gray-600">Date</span>
                                <span className="font-medium text-gray-800">{formatDate(date_achat)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="border border-gray-200 rounded-xl p-6 bg-white shadow-sm">
                        <h3 className="font-semibold text-gray-800 text-lg mb-5 flex items-center space-x-3">
                            <div className="p-2.5 bg-blue-100 rounded-lg text-blue-600">
                                <FaMoneyBillWave className="text-xl" />
                            </div>
                            <span>Détails de paiement</span>
                        </h3>
                        <div className="space-y-6">
                            <div className={`flex items-center justify-between px-4 py-3 rounded-lg ${paymentStatus.bg}`}>
                                <div className="flex items-center space-x-3">
                                    <div className="text-lg">{paymentStatus.icon}</div>
                                    <span className={`font-medium ${paymentStatus.textColor}`}>{paymentStatus.text}</span>
                                </div>
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${paymentStatus.badgeColor}`}>
                                    {Math.round(paymentPercentage)}% payé
                                </span>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-600">Progression du paiement</span>
                                    <span className="font-medium">{Math.round(paymentPercentage)}%</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2.5">
                                    <div
                                        className={`h-2.5 rounded-full ${paymentStatus.progressColor}`}
                                        style={{ width: `${paymentPercentage}%` }}
                                    ></div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="bg-blue-50 p-3 rounded-lg">
                                    <div className="text-xs text-blue-600 mb-1">Montant total</div>
                                    <div className="font-bold text-blue-800">{formatMoney(prix_total)}</div>
                                </div>

                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <div className="text-xs text-gray-500 mb-1">Montant payé</div>
                                            <div className="font-bold text-gray-800">{formatMoney(montant_paye)}</div>
                                        </div>
                                        {remainingAmount > 0 && (
                                            <div className="text-right">
                                                <div className="text-xs text-gray-500 mb-1">Reste à payer</div>
                                                <div className="font-bold text-red-600">{formatMoney(remainingAmount)}</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Products */}
                <div>
                    <h3 className="font-semibold text-gray-800 text-lg mb-5 flex items-center space-x-3">
                        <div className="p-2.5 bg-blue-100 rounded-lg text-blue-600">
                            <GiRolledCloth className="text-xl" />
                        </div>
                        <span>Articles commandés ({items.length})</span>
                    </h3>

                    <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Produit</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantité</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prix unitaire</th>
                                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                {items.map((item, index) => (
                                    <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="font-medium text-gray-900">{getProductName(item.produit_id)}</div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="flex items-center space-x-2">
                                                {getTypeIcon(item.type)}
                                                <span className="capitalize font-medium text-gray-700">{item.type}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="flex items-center space-x-2">
                                                {item.quantite_rouleau > 0 && (
                                                    <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-md text-sm font-medium">
                                                        {item.quantite_rouleau} Rouleau{item.quantite_rouleau > 1 ? 'x' : ''}
                                                    </span>
                                                )}
                                                {item.quantite_balle > 0 && (
                                                    <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-md text-sm font-medium">
                                                        {item.quantite_balle} Balle{item.quantite_balle > 1 ? 's' : ''}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="flex flex-col space-y-1.5">
                                                {item.quantite_rouleau > 0 && (
                                                    <span className="text-gray-600">{formatMoney(item.prix_rouleau)}/R</span>
                                                )}
                                                {item.quantite_balle > 0 && (
                                                    <span className="text-gray-600">{formatMoney(item.prix_balle)}/B</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-5 whitespace-nowrap">
                                            <div className="text-lg font-semibold text-gray-900">
                                                {formatMoney(item.prix_total)}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Summary */}
                <div className="flex flex-col items-end pt-6 border-t border-gray-200">
                    <div className="flex items-center space-x-8">
                        <div className="text-right">
                            <div className="text-sm text-gray-500 mb-1">Montant total</div>
                            <div className="text-2xl font-bold text-blue-600">{formatMoney(prix_total)}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}