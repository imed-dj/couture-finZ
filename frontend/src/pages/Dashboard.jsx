import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, LayoutDashboard, History } from 'lucide-react';
import PresenceJPage from '../components/PresenceJPage';
import Sidebar from '../components/Sidebar';

function Dashboard() {
    const navigate = useNavigate();
    const [isCollapsed, setIsCollapsed] = useState(false);

    const goToEmployees = () => {
        navigate('/employees');
    };

    const goToHistorique = () => {
        navigate('/historique-presence');
    };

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
                <div className="p-6 lg:p-8">


                    <div className="relative z-10 max-w-7xl mx-auto px-6 py-10">
                        {/* Présence journalière */}
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-800">
                                Présence des employés - Aujourd’hui
                            </h2>
                            <button
                                onClick={goToHistorique}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition"
                            >
                                <History className="w-5 h-5" />
                                Historique
                            </button>
                        </div>

                        <PresenceJPage />
                    </div>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;
