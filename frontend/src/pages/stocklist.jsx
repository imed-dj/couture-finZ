import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    FaSearch,
    FaBoxes,
    FaSpinner,
    FaChevronLeft,
    FaChevronRight,
    FaRuler,
    FaLayerGroup
} from 'react-icons/fa';
import Sidebar from "../components/Sidebar";

export default function StockList() {
    const [stocks, setStocks] = useState([]);
    const [filteredStocks, setFilteredStocks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const itemsPerPage = 10;
    const [isCollapsed, setIsCollapsed] = useState(false);

    useEffect(() => {
        const fetchStocks = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/stocks');
                const stocksWithProduit = await Promise.all(
                    res.data.map(async (stock) => {
                        const produitRes = await axios.get(`http://localhost:5000/api/produits/${stock.produit_id}`);
                        return {
                            ...stock,
                            produit: produitRes.data
                        };
                    })
                );
                setStocks(stocksWithProduit);
                setFilteredStocks(stocksWithProduit);
            } catch (err) {
                console.error('Erreur lors du chargement des stocks :', err);
            } finally {
                setLoading(false);
            }
        };

        fetchStocks();
    }, []);

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setFilteredStocks(stocks);
        } else {
            const filtered = stocks.filter(stock =>
                stock.produit.nom.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredStocks(filtered);
        }
        setPage(1); // Reset to first page when search changes
    }, [searchTerm, stocks]);

    // Pagination logic
    const totalPages = Math.ceil(filteredStocks.length / itemsPerPage);
    const paginatedStocks = filteredStocks.slice(
        (page - 1) * itemsPerPage,
        page * itemsPerPage
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <FaSpinner className="animate-spin text-3xl text-blue-500" />
                <span className="ml-2 text-gray-600">Chargement des stocks...</span>
            </div>
        );
    }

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
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                {/* Header with search */}
                <div className="bg-blue-600 text-white p-4">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                        <div className="flex items-center space-x-3">
                            <div className="p-2">
                                <FaBoxes className="text-2xl text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold">Inventaire des Stocks</h2>
                                <p className="text-blue-100 text-sm mt-1">
                                    {filteredStocks.length} produit{filteredStocks.length !== 1 ? 's' : ''} en stock
                                </p>
                            </div>
                        </div>

                        <div className="relative w-full md:w-64">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FaSearch className="text-gray-400" />
                            </div>
                            <input
                                type="text"
                                placeholder="Rechercher un produit..."
                                className="pl-10 w-full p-2 border text-black border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                        <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <div className="flex items-center space-x-1">
                                    <FaBoxes className="text-blue-600" />
                                    <span>Produit</span>
                                </div>
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <div className="flex items-center space-x-1">
                                    <FaRuler className="text-blue-600" />
                                    <span>Total Rouleaux</span>
                                </div>
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                <div className="flex items-center space-x-1">
                                    <FaLayerGroup className="text-blue-600" />
                                    <span>Équivalent en Balles</span>
                                </div>
                            </th>
                        </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                        {paginatedStocks.length === 0 ? (
                            <tr>
                                <td colSpan="3" className="px-6 py-12">
                                    <div className="text-center">
                                        <div className="mx-auto h-24 w-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                                            <FaBoxes className="h-12 w-12 text-slate-400" />
                                        </div>
                                        <h3 className="text-lg font-medium text-slate-900 mb-2">Aucun stock trouvé</h3>
                                        <p className="text-slate-500">
                                            {searchTerm
                                                ? 'Essayez une autre recherche.'
                                                : 'Aucun produit en stock pour le moment.'}
                                        </p>
                                    </div>
                                </td>
                            </tr>
                        ) : (
                            paginatedStocks.map((stock) => {
                                const rouleaux = stock.quantite_rouleau;
                                const rouleauxParBalle = stock.produit.rouleaux_par_balle || 1;
                                const balles = Math.floor(rouleaux / rouleauxParBalle);
                                const resteRouleaux = rouleaux % rouleauxParBalle;

                                return (
                                    <tr key={stock.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">
                                                {stock.produit.nom}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                                    <FaRuler className="text-blue-600" />
                                                </div>
                                                <span className="text-lg font-semibold">{rouleaux}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 bg-indigo-100 rounded-full flex items-center justify-center mr-3">
                                                    <FaLayerGroup className="text-indigo-600" />
                                                </div>
                                                <div>
                                                    <div className="text-lg font-semibold">
                                                        {balles} balle{balles !== 1 ? 's' : ''}
                                                    </div>
                                                    {resteRouleaux > 0 && (
                                                        <div className="text-sm text-gray-500">
                                                            + {resteRouleaux} rouleau{resteRouleaux !== 1 ? 'x' : ''}
                                                        </div>
                                                    )}
                                                </div>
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
                {filteredStocks.length > 0 && (
                    <div className="bg-white px-6 py-4 border-t border-gray-200">
                        <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                            <div className="text-sm text-gray-700">
                                Affichage de <span className="font-medium">{(page - 1) * itemsPerPage + 1}</span> à{' '}
                                <span className="font-medium">
                                    {Math.min(page * itemsPerPage, filteredStocks.length)}
                                </span>{' '}
                                sur <span className="font-medium">{filteredStocks.length}</span> résultats
                            </div>

                            <div className="flex items-center space-x-2">
                                <button
                                    disabled={page <= 1}
                                    onClick={() => setPage(p => p - 1)}
                                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                                >
                                    <FaChevronLeft className="w-4 h-4 mr-1" />
                                    Précédent
                                </button>

                                <div className="flex items-center space-x-1">
                                    <span className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg">
                                        Page {page}
                                    </span>
                                </div>

                                <button
                                    disabled={page >= totalPages}
                                    onClick={() => setPage(p => p + 1)}
                                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                                >
                                    Suivant
                                    <FaChevronRight className="w-4 h-4 ml-1" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
            </main>
        </div>
    );
}