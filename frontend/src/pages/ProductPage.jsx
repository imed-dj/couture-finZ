import React, { useEffect, useState } from 'react';
import {
    fetchProduits,
    createProduit,
    updateProduit,
    deleteProduit
} from '../api/produitApi';
import ProductForm from '../components/ProductForm';
import Swal from 'sweetalert2';
import Sidebar from "../components/Sidebar";


// SVG Icons
const ProductIcon = () => (
    <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
);

const EditIcon = () => (
    <svg className="w-5 h-5 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
);

const DeleteIcon = () => (
    <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

export default function ProductPage() {
    const [produits, setProduits] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [selectedProduit, setSelectedProduit] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isCollapsed, setIsCollapsed] = useState(false);

    const loadProduits = async () => {
        try {
            setIsLoading(true);
            const res = await fetchProduits();
            setProduits(res.data);
        } catch (error) {
            Swal.fire('Error', 'Failed to load products', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadProduits();
    }, []);

    const filteredProduits = produits.filter(produit =>
        produit.nom.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleEdit = (produit) => {
        setSelectedProduit(produit);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Delete Product?',
            text: "This action cannot be undone!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
            reverseButtons: true
        });

        if (result.isConfirmed) {
            try {
                await deleteProduit(id);
                await Swal.fire(
                    'Deleted!',
                    'The product has been deleted.',
                    'success'
                );
                loadProduits();
            } catch (error) {
                const message = error.response?.data?.error || 'Failed to delete product';
                Swal.fire('Error', message, 'error');
            }
        }
    };


    const handleSubmit = async (data) => {
        try {
            if (selectedProduit?.id) {
                await updateProduit(selectedProduit.id, data);
                Swal.fire('Success', 'Product updated successfully', 'success');
            } else {
                await createProduit(data);
                Swal.fire('Success', 'Product created successfully', 'success');
            }
            setShowForm(false);
            setSelectedProduit(null);
            loadProduits();
        } catch (error) {
            Swal.fire('Error', 'Operation failed', 'error');
        }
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
                    <div
                        className={`p-6 lg:p-8${showForm ? 'overflow-hidden' : ''}`}>
                        <div className="max-w-7xl mx-auto relative">
                            {/* Blur effect when form is open */}
                            <div className={`transition-all ${showForm ? 'blur-sm' : ''}`}>
                                {/* Search and filter section */}
                                <div className="bg-white rounded-2xl shadow-2xl p-6 mb-8 border border-gray-100">
                                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                                        {/* Search bar */}
                                        <div className="relative flex-grow max-w-2xl">
                                            <div
                                                className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                                <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor"
                                                     viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                                                </svg>
                                            </div>
                                            <input
                                                type="text"
                                                placeholder="Search products..."
                                                className="block w-full pl-12 pr-4 py-3 border-2 border-blue-100 rounded-xl bg-white shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-blue-400 text-gray-700 placeholder-blue-300 transition-all duration-300 hover:shadow-md"
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                            {searchTerm && (
                                                <button
                                                    onClick={() => setSearchTerm('')}
                                                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-blue-400 hover:text-blue-600 transition-colors"
                                                >
                                                    <svg className="h-5 w-5" fill="none" stroke="currentColor"
                                                         viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round"
                                                              strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
                                                    </svg>
                                                </button>
                                            )}
                                        </div>

                                        {/* Add product button */}
                                        <button
                                            onClick={() => {
                                                setSelectedProduit(null);
                                                setShowForm(true);
                                            }}
                                            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 active:scale-95 group"
                                        >
                                            <svg className="w-5 h-5 transition-transform group-hover:rotate-90"
                                                 fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M12 4v16m8-8H4"/>
                                            </svg>
                                            <span className="font-medium">Add Product</span>
                                        </button>
                                    </div>
                                </div>

                                {/* Main content */}
                                <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200">
                                    <div className="p-6">
                                        {/* Table header */}
                                        <div className="flex justify-between items-center mb-6">
                                            <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
                                                <ProductIcon/>
                                                <span className="ml-2">Product List</span>
                                            </h2>
                                            <p className="text-sm text-gray-500">
                                                {filteredProduits.length} {filteredProduits.length === 1 ? 'product' : 'products'} found
                                            </p>
                                        </div>

                                        {isLoading ? (
                                            <div className="flex justify-center items-center h-64">
                                                <div
                                                    className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                                            </div>
                                        ) : produits.length === 0 ? (
                                            <div className="text-center py-12">
                                                <svg className="mx-auto h-16 w-16 text-gray-400" fill="none"
                                                     stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1}
                                                          d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                                </svg>
                                                <h3 className="mt-4 text-xl font-medium text-gray-700">No products
                                                    found</h3>
                                                <p className="mt-2 text-gray-500">Get started by adding your first
                                                    product</p>
                                                <div className="mt-6">
                                                    <button
                                                        onClick={() => setShowForm(true)}
                                                        className="inline-flex items-center px-6 py-3 border border-transparent shadow-sm text-sm font-medium rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transform hover:scale-105 transition-transform"
                                                    >
                                                        <svg className="-ml-1 mr-2 h-5 w-5" fill="none"
                                                             stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round"
                                                                  strokeWidth={2} d="M12 4v16m8-8H4"/>
                                                        </svg>
                                                        Add Product
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="overflow-x-auto">
                                                <table className="min-w-full divide-y divide-gray-200">
                                                    <thead className="bg-gray-50">
                                                    <tr>
                                                        <th scope="col"
                                                            className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Product Name
                                                        </th>
                                                        <th scope="col"
                                                            className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Rolls per Bundle
                                                        </th>
                                                        <th scope="col"
                                                            className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                                            Actions
                                                        </th>
                                                    </tr>
                                                    </thead>
                                                    <tbody className="bg-white divide-y divide-gray-200">
                                                    {filteredProduits.map(produit => (
                                                        <tr key={produit.id}
                                                            className="text-gray-700 hover:bg-blue-50 transition-colors duration-200">
                                                            <td className="px-6 py-5 whitespace-nowrap">
                                                                <div className="flex items-center">
                                                                    <div
                                                                        className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                                        <ProductIcon/>
                                                                    </div>
                                                                    <div className="ml-4">
                                                                        <div
                                                                            className="text-sm font-medium text-blue-800">{produit.nom}</div>
                                                                    </div>
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-5 whitespace-nowrap">
                                                                <div
                                                                    className="text-sm text-blue-800">{produit.rouleaux_par_balle}</div>
                                                            </td>
                                                            <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                                <button
                                                                    onClick={() => handleEdit(produit)}
                                                                    className="text-orange-600 bg-orange-100 hover:text-orange-800 hover:bg-orange-200 p-2 rounded-lg transition-colors transform hover:scale-110"
                                                                >
                                                                    <EditIcon/>
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDelete(produit.id)}
                                                                    className="text-red-600 hover:text-red-800 p-2 rounded-lg bg-red-100 hover:bg-red-200 transition-colors transform hover:scale-110"
                                                                >
                                                                    <DeleteIcon/>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Product Form Modal */}
                            {showForm && (
                                <div className="fixed inset-0 flex items-center justify-center z-50">
                                    <div
                                        className="absolute inset-0 bg-black bg-opacity-30"
                                        onClick={() => {
                                            setShowForm(false);
                                            setSelectedProduit(null);
                                        }}
                                    ></div>

                                    <div className="relative z-10 w-full max-w-2xl mx-4">
                                        <ProductForm
                                            isOpen={showForm}
                                            onClose={() => {
                                                setShowForm(false);
                                                setSelectedProduit(null);
                                            }}
                                            onSubmit={handleSubmit}
                                            initialData={selectedProduit}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
            </main>
        </div>

                    );
                    }