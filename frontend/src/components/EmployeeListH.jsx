import React, { useState } from 'react';
import {
    FiEdit2,
    FiTrash2,
    FiUser,
    FiPhone,
    FiBriefcase,
    FiClock,
    FiMeh,
    FiChevronDown,
    FiChevronUp,
    FiSearch,
    FiCalendar
} from 'react-icons/fi';
import EmployeeYPaymentModal from "./EmployeeHPaymentModal";
import { useNavigate } from 'react-router-dom';

function EmployeeListH({ employees, onEdit, onDelete, isJ }) {
    const navigate = useNavigate(); // 👈 ici, hook dans le composant
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedRow, setExpandedRow] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const sortedEmployees = [...employees].sort((a, b) => {
        if (sortConfig.key) {
            if (a[sortConfig.key] < b[sortConfig.key]) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (a[sortConfig.key] > b[sortConfig.key]) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
        }
        return 0;
    });

    const filteredEmployees = sortedEmployees.filter(emp =>
        `${emp.first_name || ''} ${emp.last_name || ''} ${emp.role || ''} ${emp.phone || ''}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const toggleExpand = (id) => {
        setExpandedRow(expandedRow === id ? null : id);
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return new Intl.DateTimeFormat('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        }).format(date);
    };
    return (
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
            {/* Search and Filter Header */}
            <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-grow max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FiSearch className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Rechercher un employé..."
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="text-sm text-gray-500">
                        {filteredEmployees.length} {filteredEmployees.length === 1 ? 'employé trouvé' : 'employés trouvés'}
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('first_name')}>
                            <div className="flex items-center">
                                <FiUser className="h-4 w-4 mr-2 text-blue-500" />
                                Nom
                                {sortConfig.key === 'first_name' && (
                                    <span className="ml-1">
                                            {sortConfig.direction === 'asc' ? <FiChevronUp className="h-4 w-4" /> : <FiChevronDown className="h-4 w-4" />}
                                        </span>
                                )}
                            </div>
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('last_name')}>
                            Prénom
                            {sortConfig.key === 'last_name' && (
                                <span className="ml-1">
                                        {sortConfig.direction === 'asc' ? <FiChevronUp className="h-4 w-4" /> : <FiChevronDown className="h-4 w-4" />}
                                    </span>
                            )}
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('role')}>
                            <div className="flex items-center">
                                <FiBriefcase className="h-4 w-4 mr-2 text-blue-500" />
                                Rôle
                                {sortConfig.key === 'role' && (
                                    <span className="ml-1">
                                            {sortConfig.direction === 'asc' ? <FiChevronUp className="h-4 w-4" /> : <FiChevronDown className="h-4 w-4" />}
                                        </span>
                                )}
                            </div>
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('phone')}>
                            <div className="flex items-center">
                                <FiPhone className="h-4 w-4 mr-2 text-blue-500" />
                                Téléphone
                                {sortConfig.key === 'phone' && (
                                    <span className="ml-1">
                                            {sortConfig.direction === 'asc' ? <FiChevronUp className="h-4 w-4" /> : <FiChevronDown className="h-4 w-4" />}
                                        </span>
                                )}
                            </div>
                        </th>
                        {isJ && (
                            <>

                                <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('absences')}>
                                    <div className="flex items-center justify-center">
                                        <FiMeh className="h-4 w-4 mr-2 text-blue-500" />
                                        Absences
                                        {sortConfig.key === 'absences' && (
                                            <span className="ml-1">
                                                    {sortConfig.direction === 'asc' ? <FiChevronUp className="h-4 w-4" /> : <FiChevronDown className="h-4 w-4" />}
                                                </span>
                                        )}
                                    </div>
                                </th>
                            </>
                        )}
                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                        </th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {filteredEmployees.map((emp) => (
                        <React.Fragment key={emp.id}>
                            <tr
                                className="hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                                onClick={() => toggleExpand(emp.id)}
                            >
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div
                                            className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 flex items-center justify-center text-blue-600 font-medium">
                                            {(emp.first_name?.charAt(0) || '?')}{(emp.last_name?.charAt(0) || '?')}
                                        </div>

                                        <div className="ml-4">
                                            <div className="text-sm font-medium text-gray-900">{emp.first_name}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-700">{emp.last_name}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-700">{emp.role}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm text-gray-700">{emp.phone}</div>
                                </td>
                                {isJ && (
                                    <>
                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                    {Number(emp.days_worked).toFixed(1)}

                                                </span>
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                                <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                                                    {emp.absences}
                                                </span>
                                        </td>
                                    </>
                                )}
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <div className="flex justify-end space-x-3">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onEdit(emp);
                                            }}
                                            className="text-indigo-600 hover:text-indigo-900 flex items-center"
                                        >
                                            <FiEdit2 className="h-4 w-4 mr-1" />
                                            Modifier
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDelete(emp.id);
                                            }}
                                            className="text-red-600 hover:text-red-900 flex items-center"
                                        >
                                            <FiTrash2 className="h-4 w-4 mr-1" />
                                            Supprimer
                                        </button>
                                    </div>
                                </td>
                            </tr>
                            {expandedRow === emp.id && (
                                <tr className="bg-gray-50">
                                    <td colSpan={isJ ? 8 : 5} className="px-6 py-4">
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                            <div className="p-3 bg-white rounded-lg shadow-xs">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Contact</h4>
                                                <p className="text-sm text-gray-700">{emp.phone}</p>
                                                {emp.address && <p className="text-sm text-gray-700 mt-1">{emp.address}</p>}
                                            </div>
                                            <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-100">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center">
                                                    <FiCalendar className="h-4 w-4 mr-2 text-blue-500" />
                                                    Date de création
                                                </h4>
                                                <p className="text-sm text-gray-700">
                                                    {formatDate(emp.created_at)}
                                                </p>
                                            </div>
                                            <div className="p-3 bg-white rounded-lg shadow-xs">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Actions
                                                    rapides</h4>
                                                <div className="flex space-x-2">


                                                    <button
                                                        className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded hover:bg-green-100"
                                                        onClick={(e) => {e.stopPropagation(); navigate(`/historique-paiementsh/${emp.id}`);
                                                        }}
                                                    >
                                                        Historique
                                                    </button>


                                                    {/* Bouton existant Voir les paiements */}
                                                    <button
                                                        className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded hover:bg-blue-100"
                                                        onClick={() => setIsModalOpen(true)}
                                                    >
                                                        Voir les paiements
                                                    </button>
                                                </div>


                                                <EmployeeYPaymentModal
                                                    isOpen={isModalOpen}
                                                    onClose={() => setIsModalOpen(false)}
                                                    employeeId={emp.id}
                                                    employeeName={`${emp.first_name} ${emp.last_name}`}
                                                />

                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </React.Fragment>
                    ))}
                    </tbody>
                </table>
            </div>

            {filteredEmployees.length === 0 && (
                <div className="text-center py-12">
                    <div className="mx-auto h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                        <FiUser className="h-12 w-12 text-gray-400"/>
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-1">Aucun employé trouvé</h3>
                    <p className="text-sm text-gray-500 max-w-md mx-auto">
                        {searchTerm ?
                            "Aucun employé ne correspond à votre recherche. Essayez d'autres termes." :
                            "Commencez par ajouter un nouvel employé à votre équipe."
                        }
                    </p>
                </div>
            )}
        </div>
    );
}

export default EmployeeListH;