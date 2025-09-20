import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingCart,
    Gamepad2,
    Coins,
    LogOut,
    History,
    BarChart2,
    Info // Added info icon
} from 'lucide-react';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const navItems = [
        { label: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/post' },
        { label: 'Products', icon: <ShoppingCart size={20} />, path: '/products' },
        { label: 'Salon', icon: <Gamepad2 size={20} />, path: '/gaming-salon' },
        { label: 'Finance', icon: <Coins size={20} />, path: '/transactions' },
        { label: 'History', icon: <History size={20} />, path: '/historique' },
        { label: 'Statistics', icon: <BarChart2 size={20} />, path: '/statistics' },
        { label: 'Info', icon: <Info size={20} />, path: '/info' } // New info page
    ];

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    return (
        <nav className="w-full h-16 bg-gradient-to-r from-[#0f0c29] via-[#302b63] to-[#24243e] text-white flex items-center justify-between px-6 shadow-md border-b border-[#1e1e2f] z-50">
            {/* Brand Logo or Title */}
            <div className="group flex items-center cursor-default">
                <span className="text-2xl font-bold bg-gradient-to-r from-blue-500 to-indigo-600 bg-clip-text text-transparent transition-all duration-500 group-hover:from-indigo-600 group-hover:to-blue-500">
                    Domino
                </span>
                <span className="text-2xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent transition-all duration-500 group-hover:from-pink-500 group-hover:to-purple-500">
                    Soft
                </span>
                <span className="ml-2 text-xl opacity-80 transition-transform duration-300 group-hover:scale-110 group-hover:opacity-100">
                    🎮
                </span>
            </div>

            {/* Navigation Buttons */}
            <div className="flex gap-6 items-center">
                {navItems.map((item, index) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <button
                            key={index}
                            onClick={() => navigate(item.path)}
                            className={`group flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300 relative 
                                ${
                                isActive
                                    ? 'bg-purple-600 shadow-lg scale-105'
                                    : 'hover:bg-white/10 hover:scale-105'
                            }`}
                        >
                            <span className="text-white">{item.icon}</span>
                            <span
                                className={`${
                                    isActive ? 'text-white font-semibold' : 'text-gray-300 group-hover:text-white'
                                } transition`}
                            >
                                {item.label}
                            </span>
                            {isActive && (
                                <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-purple-400 rounded-full shadow-md" />
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Logout */}
            <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md transition-all duration-300 hover:scale-105"
            >
                <LogOut size={20} />
                <span>Logout</span>
            </button>
        </nav>
    );
};

export default Navbar;