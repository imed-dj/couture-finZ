import React, { useState } from 'react';
import { FiEdit2, FiTrash2, FiUser, FiPhone, FiBriefcase, FiClock, FiMeh, FiChevronDown, FiChevronUp, FiSearch, FiCalendar, FiMapPin } from 'react-icons/fi';
import EmployeePaymentModal from "./EmployeePaymentModal";
import EmployeeYPaymentModal from "./EmployeeYPaymentModal";
import { useNavigate } from 'react-router-dom';

function EmployeeList({ employees, onEdit, onDelete, isJ }) {
    const navigate = useNavigate();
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
        `${emp.first_name} ${emp.last_name} ${emp.role} ${emp.phone}`.toLowerCase().includes(searchTerm.toLowerCase())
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

    // Fonction pour formater la date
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
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="relative flex-grow max-w-md">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <FiSearch className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Rechercher un employé..."
                            className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="text-sm text-gray-600 font-medium bg-white px-3 py-1 rounded-lg border border-gray-200">
                        {filteredEmployees.length} {filteredEmployees.length === 1 ? 'employé trouvé' : 'employés trouvés'}
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                    <tr>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('first_name')}>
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
                        <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('last_name')}>
                            Prénom
                            {sortConfig.key === 'last_name' && (
                                <span className="ml-1">
                                    {sortConfig.direction === 'asc' ? <FiChevronUp className="h-4 w-4" /> : <FiChevronDown className="h-4 w-4" />}
                                </span>
                            )}
                        </th>
                        <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('role')}>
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
                        <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('phone')}>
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
                                <th scope="col" className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('days_worked')}>
                                    <div className="flex items-center justify-center">
                                        <FiClock className="h-4 w-4 mr-2 text-blue-500" />
                                        Jours
                                        {sortConfig.key === 'days_worked' && (
                                            <span className="ml-1">
                                                {sortConfig.direction === 'asc' ? <FiChevronUp className="h-4 w-4" /> : <FiChevronDown className="h-4 w-4" />}
                                            </span>
                                        )}
                                    </div>
                                </th>

                                <th scope="col" className="px-6 py-4 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer" onClick={() => requestSort('absences')}>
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
                        <th scope="col" className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                        </th>
                    </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                    {filteredEmployees.map((emp) => (
                        <React.Fragment key={emp.id}>
                            <tr
                                className="hover:bg-gray-50 transition-colors duration-150 cursor-pointer group"
                                onClick={() => toggleExpand(emp.id)}
                            >
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center">
                                        <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 flex items-center justify-center text-blue-600 font-medium shadow-sm group-hover:shadow-md transition-shadow">
                                            {emp.first_name.charAt(0)}{emp.last_name.charAt(0)}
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
                                            <span className="px-3 py-1.5 inline-flex text-xs leading-5 font-semibold rounded-full bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700 border border-blue-200">
                                                {Number(emp.days_worked).toFixed(1)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap text-center">
                                            <span className="px-3 py-1.5 inline-flex text-xs leading-5 font-semibold rounded-full bg-gradient-to-r from-red-100 to-red-200 text-red-700 border border-red-200">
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
                                            className="text-indigo-600 hover:text-indigo-900 flex items-center transition-colors duration-200 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-lg"
                                        >
                                            <FiEdit2 className="h-4 w-4 mr-1" />
                                            Modifier
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                onDelete(emp.id);
                                            }}
                                            className="text-red-600 hover:text-red-900 flex items-center transition-colors duration-200 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg"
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
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                            <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-100">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center">
                                                    <FiPhone className="h-4 w-4 mr-2 text-blue-500" />
                                                    Contact
                                                </h4>
                                                <p className="text-sm text-gray-700 mb-2">{emp.phone}</p>
                                                {emp.address && (
                                                    <p className="text-sm text-gray-700 flex items-center">
                                                        <FiMapPin className="h-4 w-4 mr-1 text-gray-400" />
                                                        {emp.address}
                                                    </p>
                                                )}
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
                                            <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-100">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center">
                                                    <FiClock className="h-4 w-4 mr-2 text-blue-500" />
                                                    Jours travaillés
                                                </h4>
                                                <p className="text-sm font-medium text-gray-900">{Number(emp.days_worked).toFixed(1)}</p>
                                            </div>
                                            <div className="p-4 bg-white rounded-xl shadow-xs border border-gray-100">
                                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center">
                                                    <FiMeh className="h-4 w-4 mr-2 text-blue-500" />
                                                    Absences
                                                </h4>
                                                <p className="text-sm font-medium text-gray-900">{emp.absences || 0}</p>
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
                <div className="text-center py-16 bg-gradient-to-b from-gray-50 to-white">
                    <div className="mx-auto h-24 w-24 rounded-full bg-gray-100 flex items-center justify-center mb-4 border border-gray-200">
                        <FiUser className="h-12 w-12 text-gray-400" />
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

export default EmployeeList;