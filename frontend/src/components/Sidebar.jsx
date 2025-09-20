import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Scissors,
    Package,
    ShoppingCart,
    Archive,
    Calendar,
    ChevronLeft,
    ChevronRight,
    DollarSign,
    Coins,
    Calculator,
} from 'lucide-react';

const Sidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(false); // Gestion interne du state

    const menuItems = [
        {
            title: 'Tableau de bord',
            icon: LayoutDashboard,
            path: '/dashboard',
            color: 'from-purple-600 to-indigo-600',
        },
        {
            title: 'Employés',
            icon: Users,
            path: '/employees',
            color: 'from-blue-600 to-cyan-600',
        },
        {
            title: 'Atelier Matlas',
            icon: Scissors,
            path: '/matlas',
            color: 'from-green-600 to-emerald-600',
        },
        {
            title: 'Atelier Fsala',
            icon: Scissors,
            path: '/fsala',
            color: 'from-orange-600 to-red-600',
        },
        {
            title: 'Paiements Fsala',
            icon: DollarSign,
            path: '/paiements-y',
            color: 'from-pink-600 to-rose-600',
        },
        {
            title: 'Paiements Hdada',
            icon: Coins,
            path: '/paiements-h',
            color: 'from-yellow-600 to-amber-600',
        },
        {
            title: 'Produits',
            icon: Package,
            path: '/produits',
            color: 'from-violet-600 to-purple-600',
        },
        {
            title: 'Achats',
            icon: ShoppingCart,
            path: '/achats',
            color: 'from-teal-600 to-cyan-600',
        },
        {
            title: 'Stock',
            icon: Archive,
            path: '/stock',
            color: 'from-amber-600 to-orange-600',
        },
        {
            title: 'Comptes',
            icon: Calculator,
            path: '/compte',
            color: 'from-emerald-600 to-teal-600',
        },
    ];

    return (
        <div
            className={`fixed left-0 top-0 h-full bg-white/90 backdrop-blur-xl border-r border-white/30 shadow-2xl z-40 transition-all duration-300 ${
                isCollapsed ? 'w-16 lg:w-20' : 'w-64 lg:w-72'
            }`}
        >
            {/* Header */}
            <div
                className={`border-b border-white/20 transition-all duration-300 ${
                    isCollapsed ? 'p-2 lg:p-4' : 'p-4 lg:p-6'
                }`}
            >
                <div className="flex items-center gap-3 justify-center">
                    <div
                        className={`bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl shadow-lg transition-all duration-300 ${
                            isCollapsed ? 'p-2 lg:p-3' : 'p-2 lg:p-3'
                        }`}
                    >
                        <Scissors
                            className={`text-white transition-all duration-300 ${
                                isCollapsed ? 'w-5 h-5 lg:w-6 lg:h-6' : 'w-6 h-6 lg:w-8 lg:h-8'
                            }`}
                        />
                    </div>
                    {!isCollapsed && (
                        <div className="hidden sm:block">
                            <h1 className="text-lg lg:text-xl font-bold bg-gradient-to-r from-gray-900 via-purple-900 to-indigo-900 bg-clip-text text-transparent">
                                Atelier Couture
                            </h1>
                            <p className="text-xs lg:text-sm text-gray-600">Gestion complète</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Menu Items */}
            <nav
                className={`space-y-1 lg:space-y-2 overflow-y-auto h-[calc(100vh-140px)] transition-all duration-300 ${
                    isCollapsed ? 'p-1 lg:p-2 pb-16 lg:pb-24' : 'p-2 lg:p-4 pb-24 lg:pb-32'
                }`}
            >
                {menuItems.map((item, index) => {
                    const Icon = item.icon;
                    return (
                        <div key={index}>
                            <NavLink
                                to={item.path}
                                className={({ isActive }) =>
                                    `w-full flex items-center transition-all duration-300 group ${
                                        isActive
                                            ? `bg-gradient-to-r ${item.color} text-white shadow-lg transform scale-105`
                                            : 'hover:bg-white/60 text-gray-700 hover:shadow-md'
                                    } ${
                                        isCollapsed
                                            ? 'justify-center p-2 lg:p-3 rounded-xl lg:rounded-2xl'
                                            : 'gap-3 lg:gap-4 px-3 lg:px-4 py-2 lg:py-3 rounded-xl lg:rounded-2xl'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <div
                                            className={`rounded-xl transition-all duration-300 ${
                                                isActive
                                                    ? 'bg-white/20'
                                                    : `bg-gradient-to-r ${item.color} group-hover:shadow-lg`
                                            } ${isCollapsed ? 'p-1 lg:p-2' : 'p-1.5 lg:p-2'}`}
                                        >
                                            <Icon
                                                className={`text-white transition-all duration-300 ${
                                                    isCollapsed ? 'w-4 h-4 lg:w-5 lg:h-5' : 'w-4 h-4 lg:w-5 lg:h-5'
                                                }`}
                                            />
                                        </div>
                                        {!isCollapsed && (
                                            <span className="font-medium flex-1 text-left text-sm lg:text-base truncate">
                        {item.title}
                      </span>
                                        )}
                                    </>
                                )}
                            </NavLink>
                        </div>
                    );
                })}
            </nav>

            {/* Footer */}
            <div
                className={`absolute bottom-0 left-0 right-0 border-t border-white/20 bg-white/90 backdrop-blur-xl transition-all duration-300 ${
                    isCollapsed ? 'p-2 lg:p-4' : 'p-3 lg:p-4'
                }`}
            >
                {/* Bouton de toggle */}
                <div className="mb-2 lg:mb-3 flex justify-center">
                    <button
                        onClick={() => setIsCollapsed(!isCollapsed)} // Fonctionne maintenant !
                        className={`bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-full shadow-lg transition-all duration-300 ${
                            isCollapsed ? 'p-1.5 lg:p-2' : 'p-2 lg:p-2'
                        }`}
                    >
                        {isCollapsed ? (
                            <ChevronRight className="w-3 h-3 lg:w-4 lg:h-4" />
                        ) : (
                            <ChevronLeft className="w-3 h-3 lg:w-4 lg:h-4" />
                        )}
                    </button>
                </div>

                {/* Date */}
                {!isCollapsed ? (
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl lg:rounded-2xl p-3 lg:p-4">
                        <div className="flex items-center gap-2 lg:gap-3">
                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-1.5 lg:p-2 rounded-lg lg:rounded-xl">
                                <Calendar className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
                            </div>
                            <div>
                                <p className="text-xs lg:text-sm font-medium text-gray-900">Aujourd'hui</p>
                                <p className="text-xs text-gray-600">
                                    {new Date().toLocaleDateString('fr-FR')}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex justify-center">
                        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-2 lg:p-3 rounded-lg lg:rounded-xl">
                            <Calendar className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Sidebar;