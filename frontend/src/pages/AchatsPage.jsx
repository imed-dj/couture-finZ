import React, { useEffect, useState } from 'react';
import { getAchats, createAchat, updateAchat, getAchatById } from '../api/achatsApi';
import AchatForm from '../components/AchatForm';
import AchatDetails from '../components/AchatDetails';
import AchatList from '../components/AchatList';
import { fetchProduits as fetchProduitsAPI } from '../api/produitApi';
import axios from "axios";
import { FiPlus, FiSearch, FiFilter, FiX, FiDollarSign, FiShoppingBag } from 'react-icons/fi';
import { GiClothes } from 'react-icons/gi';
import { BsThreeDotsVertical, BsArrowLeft } from 'react-icons/bs';
import Sidebar from "../components/Sidebar";

export default function AchatsPage() {
    const [achats, setAchats] = useState([]);
    const [loading, setLoading] = useState(true);
    const [produits, setProduits] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        paid: 0,
        pending: 0,
        partial: 0
    });

    const [etat, setEtat] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [selectedAchat, setSelectedAchat] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [showDetails, setShowDetails] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(false);

    const fetchAchats = async () => {
        setLoading(true);
        const params = { page, etat, search };
        try {
            const { results } = await getAchats(params);
            setAchats(results);

            setStats({
                total: results.length,
                paid: results.filter(a => a.etat_paiement === 'payé').length,
                pending: results.filter(a => a.etat_paiement === 'non payé').length,
                partial: results.filter(a => a.etat_paiement === 'versé partiellement').length
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const loadProduits = async () => {
        try {
            const response = await fetchProduitsAPI();
            setProduits(response.data);
        } catch (e) {
            console.error('Erreur chargement produits:', e);
        }
    };

    const handleCreateProduct = async (productData) => {
        try {
            const response = await axios.post('http://localhost:5000/api/produits', {
                ...productData,
                prix_rouleau: 0,
                prix_balle: 0
            });
            setProduits(prev => [...prev, response.data]);
            return response.data;
        } catch (error) {
            console.error('Failed to create product:', error);
            throw error;
        }
    };

    useEffect(() => {
        loadProduits();
        fetchAchats();
    }, []);

    useEffect(() => {
        fetchAchats();
    }, [page, etat, search]);

    const handleSubmit = async (form) => {
        const payload = {
            achat: {
                date_achat: form.date_achat,
                etat_paiement: form.etat_paiement,
                montant_paye: form.montant_paye,
                adresse_fournisseur: form.adresse_fournisseur,
                prix_total: form.prix_total || 0,
            },
            items: form.items,
        };

        try {
            if (form.id) {
                await updateAchat(form.id, payload);
            } else {
                await createAchat(payload);
            }
            setShowForm(false);
            setSelectedAchat(null);
            fetchAchats();
        } catch (err) {
            console.error('Erreur lors de la soumission :', err);
        }
    };

    const handleSelect = async (id) => {
        if (!id) return;
        const achat = await getAchatById(id);
        setSelectedAchat(achat);
        setShowDetails(true);
    };

    const handleCreate = () => {
        setSelectedAchat(null);
        setShowForm(true);
    };

    const handleUpdateClick = async (id) => {
        try {
            const achat = await getAchatById(id);
            setSelectedAchat(achat);
            setShowForm(true);
            setShowDetails(false);
        } catch (err) {
            console.error('Erreur chargement achat:', err);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('fr-DZ', {
            style: 'currency',
            currency: 'DZD',
            minimumFractionDigits: 2
        }).format(amount);
    };

    const getStatusBadge = (status) => {
        const config = {
            "payé": { color: 'bg-cyan-100 text-cyan-800', label: 'Payé' },
            "versé partiellement": { color: 'bg-fuchsia-100 text-fuchsia-800', label: 'Versé partiellement' },
            "non payé": { color: 'bg-rose-100 text-rose-800', label: 'Non payé' }
        };
        return config[status] || config["non payé"];
    };

    const closeModal = () => {
        setShowForm(false);
        setShowDetails(false);
        setSelectedAchat(null);
    };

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
                <div className="p-6 lg:p-8">            {/* Header */}
                    <header className="bg-white/80 backdrop-blur-lg shadow-sm">
                <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <div className="bg-fuchsia-600 p-2 rounded-lg">
                            <GiClothes className="text-white text-xl" />
                        </div>
                        <h1 className="text-xl font-semibold text-fuchsia-800">Gestion des Achats</h1>
                    </div>
                    <button
                        onClick={handleCreate}
                        className="flex items-center px-6 py-3 bg-gradient-to-r from-fuchsia-600 to-cyan-500 text-white rounded-xl shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 active:scale-95 group"
                    >
                        <FiPlus className="mr-2" />
                        Nouvel Achat
                    </button>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white/90 backdrop-blur-lg p-4 rounded-2xl shadow border border-fuchsia-100">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-fuchsia-100 mr-3">
                                <FiShoppingBag className="text-fuchsia-600" />
                            </div>
                            <div>
                                <p className="text-sm text-fuchsia-500">Total Achats</p>
                                <p className="text-xl font-semibold">{stats.total}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/90 backdrop-blur-lg p-4 rounded-2xl shadow border border-cyan-100">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-cyan-100 mr-3">
                                <FiDollarSign className="text-cyan-600" />
                            </div>
                            <div>
                                <p className="text-sm text-cyan-500">Payés</p>
                                <p className="text-xl font-semibold text-cyan-600">{stats.paid}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/90 backdrop-blur-lg p-4 rounded-2xl shadow border border-fuchsia-100">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-fuchsia-100 mr-3">
                                <FiDollarSign className="text-fuchsia-600" />
                            </div>
                            <div>
                                <p className="text-sm text-fuchsia-500">Partiels</p>
                                <p className="text-xl font-semibold text-fuchsia-600">{stats.partial}</p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-white/90 backdrop-blur-lg p-4 rounded-2xl shadow border border-rose-100">
                        <div className="flex items-center">
                            <div className="p-3 rounded-full bg-rose-100 mr-3">
                                <FiDollarSign className="text-rose-600" />
                            </div>
                            <div>
                                <p className="text-sm text-rose-500">Non Payés</p>
                                <p className="text-xl font-semibold text-rose-600">{stats.pending}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white/80 backdrop-blur-lg p-4 rounded-2xl shadow border border-fuchsia-100 mb-6">
                    <div className="flex flex-col md:flex-row md:items-center space-y-3 md:space-y-0 md:space-x-4">
                        <div className="relative flex-1">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <FiSearch className="text-cyan-400" />
                            </div>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Rechercher un fournisseur..."
                                className="pl-10 w-full px-4 py-3 border-2 border-cyan-100 rounded-xl bg-white/70 shadow-lg focus:outline-none focus:ring-2 focus:ring-fuchsia-300 focus:border-fuchsia-400 text-gray-700 placeholder-cyan-300 transition-all duration-300 hover:shadow-md"
                            />
                        </div>
                        <div className="flex space-x-3">
                            <div className="relative">
                                <select
                                    value={etat}
                                    onChange={(e) => setEtat(e.target.value)}
                                    className="appearance-none bg-white border-2 border-cyan-100 rounded-xl px-4 py-3 pr-8 focus:outline-none focus:ring-2 focus:ring-fuchsia-300 focus:border-fuchsia-400"
                                >
                                    <option value="">Tous les statuts</option>
                                    <option value="non payé">Non payé</option>
                                    <option value="versé partiellement">Versé partiellement</option>
                                    <option value="payé">Payé</option>
                                </select>
                                <FiFilter
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-cyan-400 pointer-events-none"/>
                            </div>
                            {(search || etat) && (
                                <button
                                    onClick={() => {
                                        setSearch('');
                                        setEtat('');
                                    }}
                                    className="flex items-center px-3 py-2 text-cyan-600 hover:text-fuchsia-600 border border-cyan-200 rounded-xl hover:bg-cyan-50 transition-colors"
                                >
                                    <FiX className="mr-1" />
                                    Effacer
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* List View */}
                <div className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-xl border border-cyan-200 overflow-hidden">
                    <AchatList
                        achats={achats}
                        loading={loading}
                        onSelect={handleSelect}
                        onEdit={handleUpdateClick}
                        page={page}
                        onPageChange={setPage}
                        formatCurrency={formatCurrency}
                        getStatusBadge={getStatusBadge}
                    />
                </div>
            </main>

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 overflow-hidden">

                                <AchatForm
                                    produits={produits}
                                    initialData={selectedAchat ? {
                                        id: selectedAchat.achat.id,
                                        date_achat: selectedAchat.achat.date_achat,
                                        etat_paiement: selectedAchat.achat.etat_paiement,
                                        montant_paye: selectedAchat.achat.montant_paye,
                                        adresse_fournisseur: selectedAchat.achat.adresse_fournisseur,
                                        prix_total: selectedAchat.achat.prix_total,
                                        items: selectedAchat.items || []
                                    } : null}
                                    onSubmit={handleSubmit}
                                    onCreateProduct={handleCreateProduct}
                                    onClose={closeModal}
                                />

                </div>
            )}

            {/* Details Modal */}
            {showDetails && selectedAchat && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div
                        className="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-sm"
                        onClick={closeModal}
                    ></div>

                    <div className="relative z-10 w-full max-w-7xl bg-white rounded-2xl shadow-2xl border border-fuchsia-200 max-h-[90vh] flex flex-col">
                        {/* Header */}
                        <div className="flex justify-between items-center p-6 border-b border-fuchsia-200 bg-gradient-to-r from-fuchsia-50 to-cyan-50">
                            <div className="flex items-center">
                                <button
                                    onClick={closeModal}
                                    className="mr-3 p-2 rounded-full hover:bg-fuchsia-100 text-fuchsia-600 hover:text-fuchsia-800 transition-colors"
                                >
                                    <BsArrowLeft className="text-xl" />
                                </button>
                                <h2 className="text-lg font-medium text-fuchsia-700">Détails de l'achat</h2>
                            </div>
                            <button
                                onClick={closeModal}
                                className="text-fuchsia-400 hover:text-fuchsia-700"
                            >
                                <FiX className="w-6 h-6" />
                            </button>
                        </div>

                        {/* Scrollable Content */}
                        <div className="overflow-y-auto px-6 py-4 flex-grow">
                            <AchatDetails
                                achat={selectedAchat}
                                produits={produits}
                                onUpdate={handleUpdateClick}
                                onClose={closeModal}
                                formatCurrency={formatCurrency}
                                getStatusBadge={getStatusBadge}
                            />
                        </div>
                    </div>
                </div>
            )}

        </div>
            </main>
        </div>
    );
}