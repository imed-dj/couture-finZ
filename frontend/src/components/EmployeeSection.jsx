import React, { useEffect, useState } from 'react';
import EmployeeForm from './EmployeeForm';
import EmployeeList from './EmployeeList';
import EmployeeListY from './EmployeeListY';
import EmployeeListH from './EmployeeListH';

import {
    fetchEmployees as fetchEmployeesAPI,
    addEmployee,
    updateEmployee,
    deleteEmployee,
} from '../services/employeeService';

import { FiPlus, FiUsers, FiClock } from "react-icons/fi";

function EmployeeSection({ title, type, refreshKey }) {
    const [employees, setEmployees] = useState([]);
    const [editing, setEditing] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const loadEmployees = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetchEmployeesAPI(type);
            setEmployees(res.data || []);
        } catch (error) {
            console.error('Erreur chargement employés:', error);
            setError('Erreur lors du chargement des employés');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet employé ?')) return;

        try {
            await deleteEmployee(type, id);
            setEmployees(prev => prev.filter(emp => emp.id !== id));
        } catch (error) {
            console.error('Erreur suppression:', error);
            setError('Erreur lors de la suppression');
        }
    };

    const handleSave = async (formData) => {
        setError(null);
        try {
            if (editing) {
                await updateEmployee(type, editing.id, formData);
                setEmployees(prev =>
                    prev.map(emp => emp.id === editing.id ? { ...emp, ...formData } : emp)
                );
            } else {
                const res = await addEmployee(type, formData);
                setEmployees(prev => [...prev, res.data]);
            }
            handleCloseForm();
        } catch (error) {
            console.error('Erreur enregistrement:', error);
            setError('Erreur lors de l\'enregistrement');
        }
    };

    const handleEdit = (employee) => {
        setEditing(employee);
        setShowForm(true);
    };

    const handleAddEmployee = () => {
        setEditing(null);
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditing(null);
        setError(null);
    };

    useEffect(() => {
        loadEmployees();
    }, [type, refreshKey]);

    const getTypeIcon = () => {
        switch (type) {
            case 'j': return <FiClock className="h-5 w-5" />;
            case 'y':
            case 'h':
                return <FiUsers className="h-5 w-5" />;
            default: return null;
        }
    };

    const getTypeLabel = () => {
        switch (type) {
            case 'j': return 'journalier';
            case 'y': return 'permanent';
            case 'h': return 'horaire';
            default: return 'inconnu';
        }
    };

    const getButtonClasses = () => {
        switch (type) {
            case 'j':
                return 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700';
            case 'y':
                return 'bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700';
            case 'h':
                return 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700';
            default:
                return 'bg-gray-400 cursor-not-allowed';
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 rounded-t-xl">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${
                            type === 'j' ? 'bg-blue-100 text-blue-600' :
                                type === 'y' ? 'bg-indigo-100 text-indigo-600' :
                                    type === 'h' ? 'bg-purple-100 text-purple-600' :
                                        'bg-gray-200 text-gray-600'
                        }`}>
                            {getTypeIcon()}
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-800">{title}</h2>
                            <p className="text-sm text-gray-600">
                                {employees.length} employé{employees.length !== 1 ? 's' : ''} de type {getTypeLabel()}{employees.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handleAddEmployee}
                        disabled={!['j', 'y', 'h'].includes(type)}
                        className={`flex items-center px-4 py-2 rounded-lg text-sm font-medium text-white transition-all duration-200 shadow-sm hover:shadow-md ${getButtonClasses()}`}
                    >
                        <FiPlus className="mr-2 h-4 w-4" />
                        Ajouter un employé
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h3 className="text-sm font-medium text-red-800">Erreur</h3>
                    <p className="mt-2 text-sm text-red-700">{error}</p>
                </div>
            )}

            {showForm && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={handleCloseForm}></div>
                        <div className="inline-block w-full max-w-2xl my-8 overflow-hidden text-left align-middle transition-all transform bg-white shadow-xl rounded-2xl">
                            <EmployeeForm
                                employee={editing}
                                onCancel={handleCloseForm}
                                onSave={handleSave}
                                isJ={type === 'j'}
                                onTypeSelect={() => {}}
                            />
                        </div>
                    </div>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center items-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
            ) : type === 'j' ? (
                <EmployeeList
                    employees={employees}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    isJ={true}
                />
            ) : type === 'y' ? (
                <EmployeeListY
                    employees={employees}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    isJ={false}
                />
            ) : type === 'h' ? (
                <EmployeeListH
                    employees={employees}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            ) : (
                <p className="text-center text-gray-500 py-4">Type d'employé inconnu</p>
            )}
        </div>
    );
}

export default EmployeeSection;
