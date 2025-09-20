import React, { useState } from 'react';
import EmployeeSection from '../components/EmployeeSection';
import { FiUsers, FiClock, FiRefreshCcw, FiHome, FiGrid, FiScissors } from 'react-icons/fi';
import { Users } from 'lucide-react';
import Sidebar from '../components/Sidebar';

function EmployeeManagement() {
    const [refreshKey, setRefreshKey] = useState(0);
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [activeTab, setActiveTab] = useState('all'); // 'all', 'j', 'y', 'h'

    const handleRefresh = () => {
        setRefreshKey(prev => prev + 1);
    };

    const tabs = [
        { id: 'all', label: 'Tous les employés', icon: <FiGrid className="mr-2" /> },
        { id: 'j', label: 'Journaliers', icon: <FiClock className="mr-2" /> },
        { id: 'y', label: 'À la tâche', icon: <FiUsers className="mr-2" /> },
        { id: 'h', label: 'hdada', icon: <FiScissors className="mr-2" /> } // Changé le label et l'icône
    ];

    return (
        <div className="flex h-screen bg-gray-50 overflow-hidden">
            {/* Sidebar */}
            <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed}/>

            {/* Main Content */}
            <main
                className={`flex-1 overflow-y-auto transition-all duration-300 ${
                    isCollapsed ? 'ml-16 lg:ml-20' : 'ml-64 lg:ml-72'
                }`}
            >
                <div className="p-6 lg:p-8">
                    {/* Header Section */}
                    <div className="mb-6 text-center relative">
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 flex justify-center items-center gap-2">
                            <Users className="w-7 h-7 text-blue-600"/>
                            Gestion du Personnel
                        </h1>
                        <p className="text-gray-500 mt-2 max-w-xl mx-auto text-sm md:text-base">
                            Visualisez, gérez et organisez vos employés journaliers, à la tâche et finisseurs en toute simplicité.
                        </p>

                        {/* 🔁 Refresh Button */}
                        <button
                            onClick={handleRefresh}
                            className="absolute top-0 right-0 flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg shadow transition-colors duration-200"
                        >
                            <FiRefreshCcw className="mr-1"/> Actualiser
                        </button>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="mb-6 bg-white rounded-lg shadow-sm border border-gray-200">
                        <nav className="flex overflow-x-auto">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center px-4 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                                        activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600 bg-blue-50'
                                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                    }`}
                                >
                                    {tab.icon}
                                    {tab.label}
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Employee Sections based on active tab */}
                    <div className="space-y-6">
                        {activeTab === 'all' && (
                            <>
                                {/* Employés Journaliers - VERT */}
                                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                                    <div className="bg-gradient-to-r from-green-50 to-green-100 px-6 py-3 border-b border-green-200">
                                        <h3 className="text-lg font-semibold text-green-800 flex items-center">
                                            <FiClock className="mr-2" />
                                            Employés Journaliers
                                        </h3>
                                    </div>
                                    <EmployeeSection
                                        title=""
                                        type="j"
                                        icon={<FiClock className="text-green-500 mr-2"/>}
                                        refreshKey={refreshKey}
                                        showTitle={false}
                                    />
                                </div>

                                {/* Employés à la tâche - VIOLET */}
                                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                                    <div className="bg-gradient-to-r from-violet-50 to-violet-100 px-6 py-3 border-b border-violet-200">
                                        <h3 className="text-lg font-semibold text-violet-800 flex items-center">
                                            <FiUsers className="mr-2" />
                                            Employés à la tâche
                                        </h3>
                                    </div>
                                    <EmployeeSection
                                        title=""
                                        type="y"
                                        icon={<FiUsers className="text-violet-500 mr-2"/>}
                                        refreshKey={refreshKey}
                                        showTitle={false}
                                    />
                                </div>

                                {/* Employés Finisseurs - BLEU (anciennement Hdada) */}
                                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-3 border-b border-blue-200">
                                        <h3 className="text-lg font-semibold text-blue-800 flex items-center">
                                            <FiScissors className="mr-2" />
                                            Employés Finisseurs
                                        </h3>
                                    </div>
                                    <EmployeeSection
                                        title=""
                                        type="h"
                                        icon={<FiScissors className="text-blue-500 mr-2"/>}
                                        refreshKey={refreshKey}
                                        showTitle={false}
                                    />
                                </div>
                            </>
                        )}

                        {activeTab === 'j' && (
                            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                                <div className="bg-gradient-to-r from-green-50 to-green-100 px-6 py-4 border-b border-green-200">
                                    <h2 className="text-xl font-semibold text-green-800 flex items-center">
                                        <FiClock className="mr-2" />
                                        Employés Journaliers
                                    </h2>
                                    <p className="text-green-600 text-sm mt-1">
                                        Gestion des employés payés à la journée
                                    </p>
                                </div>
                                <EmployeeSection
                                    title=""
                                    type="j"
                                    icon={<FiClock className="text-green-500 mr-2"/>}
                                    refreshKey={refreshKey}
                                    showTitle={false}
                                />
                            </div>
                        )}

                        {activeTab === 'y' && (
                            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                                <div className="bg-gradient-to-r from-violet-50 to-violet-100 px-6 py-4 border-b border-violet-200">
                                    <h2 className="text-xl font-semibold text-violet-800 flex items-center">
                                        <FiUsers className="mr-2" />
                                        Employés à la tâche
                                    </h2>
                                    <p className="text-violet-600 text-sm mt-1">
                                        Gestion des employés payés à la tâche
                                    </p>
                                </div>
                                <EmployeeSection
                                    title=""
                                    type="y"
                                    icon={<FiUsers className="text-violet-500 mr-2"/>}
                                    refreshKey={refreshKey}
                                    showTitle={false}
                                />
                            </div>
                        )}

                        {activeTab === 'h' && (
                            <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-200">
                                <div className="bg-gradient-to-r from-blue-50 to-blue-100 px-6 py-4 border-b border-blue-200">
                                    <h2 className="text-xl font-semibold text-blue-800 flex items-center">
                                        <FiScissors className="mr-2" />
                                        Employés Finisseurs
                                    </h2>
                                    <p className="text-blue-600 text-sm mt-1">
                                        Gestion des employés qui terminent les vêtements
                                    </p>
                                </div>
                                <EmployeeSection
                                    title=""
                                    type="h"
                                    icon={<FiScissors className="text-blue-500 mr-2"/>}
                                    refreshKey={refreshKey}
                                    showTitle={false}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

export default EmployeeManagement;