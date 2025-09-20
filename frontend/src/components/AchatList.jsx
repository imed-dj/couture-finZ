// AchatList.jsx
import React, { useState } from 'react';
import {
    FaEye,
    FaEdit,
    FaTrash,
    FaChevronLeft,
    FaChevronRight,
    FaCheck,
    FaExclamationTriangle,
    FaTimes,
    FaCalendarAlt,
    FaTruck,
    FaMoneyBillWave,
    FaSearch,
    FaFilter,

} from 'react-icons/fa';
import {GiClothes} from "react-icons/gi";

export default function AchatList({
                                      achats,
                                      onSelect,
                                      onEdit,
                                      onDelete,
                                      page,
                                      onPageChange,
                                      totalPages,
                                      isLoading = false
                                  }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [sortField, setSortField] = useState('date_achat');
    const [sortDirection, setSortDirection] = useState('desc');

    // Payment status configuration
    const getPaymentStatusConfig = (status) => {
        switch (status) {
            case 'payé':
                return {
                    icon: <FaCheck className="w-4 h-4" />,
                    label: 'Payé',
                    className: 'bg-emerald-100 text-emerald-800 border-emerald-200',
                    dotColor: 'bg-emerald-500'
                };
            case 'versé partiellement':
                return {
                    icon: <FaExclamationTriangle className="w-4 h-4" />,
                    label: 'Versement Partiel',
                    className: 'bg-amber-100 text-amber-800 border-amber-200',
                    dotColor: 'bg-amber-500'
                };
            default:
                return {
                    icon: <FaTimes className="w-4 h-4" />,
                    label: 'Non Payé',
                    className: 'bg-red-100 text-red-800 border-red-200',
                    dotColor: 'bg-red-500'
                };
        }
    };

    // Format date
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    // Format currency
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('fr-DZ', {
            style: 'currency',
            currency: 'DZD',
            minimumFractionDigits: 2
        }).format(amount);
    };

    // Filter and sort data
    const filteredAndSortedAchats = React.useMemo(() => {
        let filtered = achats;

        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(achat =>
                achat.adresse_fournisseur.toLowerCase().includes(searchTerm.toLowerCase()) ||
                achat.date_achat.includes(searchTerm)
            );
        }

        // Apply status filter
        if (filterStatus !== 'all') {
            filtered = filtered.filter(achat => achat.etat_paiement === filterStatus);
        }

        // Apply sorting
        filtered.sort((a, b) => {
            let aValue = a[sortField];
            let bValue = b[sortField];

            if (sortField === 'date_achat') {
                aValue = new Date(aValue);
                bValue = new Date(bValue);
            } else if (typeof aValue === 'string') {
                aValue = aValue.toLowerCase();
                bValue = bValue.toLowerCase();
            }

            if (sortDirection === 'asc') {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
            } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
            }
        });

        return filtered;
    }, [achats, searchTerm, filterStatus, sortField, sortDirection]);

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            setSortField(field);
            setSortDirection('asc');
        }
    };

    const getSortIcon = (field) => {
        if (sortField !== field) return null;
        return sortDirection === 'asc' ? '↑' : '↓';
    };

    if (isLoading) {
        return (
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
                <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                    <span className="ml-4 text-slate-600">Chargement des achats...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-blue-600 text-white p-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                    <div className="flex items-center space-x-3">
                        <div className="p-2">
                            <GiClothes className="text-2xl text-white" />
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold">Liste des Achats</h2>
                            <p className="text-blue-100 text-sm mt-1">
                                {filteredAndSortedAchats.length} achat{filteredAndSortedAchats.length !== 1 ? 's' : ''} trouvé{filteredAndSortedAchats.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>

                    {/* Search and Filters */}
                </div>
            </div>


            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
                    <tr>
                        <th
                            className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                            onClick={() => handleSort('date_achat')}
                        >
                            <div className="flex items-center space-x-1">
                                <FaCalendarAlt className="text-blue-600" />
                                <span>Date {getSortIcon('date_achat')}</span>
                            </div>
                        </th>
                        <th
                            className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                            onClick={() => handleSort('adresse_fournisseur')}
                        >
                            <div className="flex items-center space-x-1">
                                <FaTruck className="text-blue-600" />
                                <span>Fournisseur {getSortIcon('adresse_fournisseur')}</span>
                            </div>
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                            <div className="flex items-center space-x-1">
                                <FaExclamationTriangle className="text-blue-600" />
                                <span>État</span>
                            </div>
                        </th>
                        <th
                            className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                            onClick={() => handleSort('montant_paye')}
                        >
                            <div className="flex items-center space-x-1">
                                <FaMoneyBillWave className="text-blue-600" />
                                <span>Montant payé {getSortIcon('montant_paye')}</span>
                            </div>
                        </th>
                        <th
                            className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-100 transition-colors"
                            onClick={() => handleSort('prix_total')}
                        >
                            <div className="flex items-center space-x-1">
                                <FaMoneyBillWave className="text-emerald-600" />
                                <span>Total {getSortIcon('prix_total')}</span>
                            </div>
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                            Actions
                        </th>
                    </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                    {filteredAndSortedAchats.length === 0 ? (
                        <tr>
                            <td colSpan="6" className="px-6 py-12">
                                <div className="text-center">
                                    <div className="mx-auto h-24 w-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                                        <GiClothes className="h-12 w-12 text-slate-400" />
                                    </div>
                                    <h3 className="text-lg font-medium text-slate-900 mb-2">Aucun achat trouvé</h3>
                                    <p className="text-slate-500">
                                        {searchTerm || filterStatus !== 'all'
                                            ? 'Essayez de modifier vos critères de recherche.'
                                            : 'Commencez par créer votre premier achat de tissu.'}
                                    </p>
                                </div>
                            </td>
                        </tr>
                    ) : (
                        filteredAndSortedAchats.map((achat, index) => {
                            const statusConfig = getPaymentStatusConfig(achat.etat_paiement);
                            const paymentPercentage = achat.prix_total > 0 ? (achat.montant_paye / achat.prix_total) * 100 : 0;

                            return (
                                <tr
                                    key={achat.id}
                                    className="hover:bg-gradient-to-r hover:from-slate-50 hover:to-blue-50 transition-all duration-200 group"
                                >
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                                <FaCalendarAlt className="text-blue-600" />
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-slate-900">
                                                    {formatDate(achat.date_achat)}
                                                </div>
                                                <div className="text-sm text-slate-500">
                                                    Achat #{achat.id}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center">
                                                <FaTruck className="text-purple-600" />
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-slate-900 max-w-xs truncate">
                                                    {achat.adresse_fournisseur}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${statusConfig.className}`}>
                                            <div className={`w-2 h-2 rounded-full mr-2 ${statusConfig.dotColor}`}></div>
                                            {statusConfig.icon}
                                            <span className="ml-2">{statusConfig.label}</span>
                                        </div>
                                        {/* Payment progress bar */}
                                        <div className="mt-2 w-full bg-slate-200 rounded-full h-1.5">
                                            <div
                                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                                    achat.etat_paiement === 'paye' ? 'bg-emerald-500' :
                                                        achat.etat_paiement === 'versement' ? 'bg-amber-500' : 'bg-red-500'
                                                }`}
                                                style={{ width: `${Math.min(paymentPercentage, 100)}%` }}
                                            ></div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-medium text-slate-900">
                                            {formatCurrency(achat.montant_paye)}
                                        </div>
                                        <div className="text-xs text-slate-500">
                                            {paymentPercentage.toFixed(1)}% du total
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="text-sm font-bold text-emerald-600">
                                            {formatCurrency(achat.prix_total)}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => onSelect(achat.id)}
                                                className="inline-flex items-center px-3 py-2 border border-blue-300 rounded-lg text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200"
                                                title="Voir les détails"
                                            >
                                                <FaEye className="w-4 h-4" />
                                            </button>
                                            {onEdit && (
                                                <button
                                                    onClick={() => onEdit(achat.id)}
                                                    className="inline-flex items-center px-3 py-2 border border-purple-300 rounded-lg text-sm font-medium text-purple-700 bg-purple-50 hover:bg-purple-100 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all duration-200"
                                                    title="Modifier"
                                                >
                                                    <FaEdit className="w-4 h-4" />
                                                </button>
                                            )}

                                        </div>
                                    </td>
                                </tr>
                            );
                        })
                    )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {filteredAndSortedAchats.length > 0 && (
                <div className="bg-gradient-to-r from-slate-50 to-blue-50 px-6 py-4 border-t border-slate-200">
                    <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                        <div className="text-sm text-slate-700">
                            Affichage de <span className="font-medium">{((page - 1) * 10) + 1}</span> à{' '}
                            <span className="font-medium">
                                {Math.min(page * 10, filteredAndSortedAchats.length)}
                            </span>{' '}
                            sur <span className="font-medium">{filteredAndSortedAchats.length}</span> résultats
                        </div>

                        <div className="flex items-center space-x-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => onPageChange(page - 1)}
                                className="inline-flex items-center px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                            >
                                <FaChevronLeft className="w-4 h-4 mr-1" />
                                Précédent
                            </button>

                            <div className="flex items-center space-x-1">
                                {/* Show current page info */}
                                <span className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg">
                                    Page {page}
                                </span>
                            </div>

                            <button
                                disabled={!totalPages || page >= totalPages || filteredAndSortedAchats.length < 10}
                                onClick={() => onPageChange(page + 1)}
                                className="inline-flex items-center px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                            >
                                Suivant
                                <FaChevronRight className="w-4 h-4 ml-1" />
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}