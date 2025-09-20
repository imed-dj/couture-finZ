import { useState, useEffect } from 'react';

// SVG Icons
const CloseIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

export default function ProductForm({ isOpen, onClose, onSubmit, initialData }) {
    const [form, setForm] = useState({
        nom: '',
        rouleaux_par_balle: ''
    });

    useEffect(() => {
        if (initialData && typeof initialData === 'object') {
            setForm({
                nom: initialData.nom || '',
                rouleaux_par_balle: initialData.rouleaux_par_balle || ''
            });
        } else {
            setForm({
                nom: '',
                rouleaux_par_balle: ''
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const payload = {
            ...form,
            rouleaux_par_balle: Number(form.rouleaux_par_balle)
        };
        onSubmit(payload);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 transform transition-all duration-300 scale-95 hover:scale-100">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200">
                    <h2 className="text-2xl font-semibold text-gray-800">
                        {initialData?.id ? 'Edit Product' : 'Add New Product'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
                    >
                        <CloseIcon />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Product Name</label>
                        <div className="relative">
                            <input
                                type="text"
                                name="nom"
                                value={form.nom}
                                onChange={handleChange}
                                placeholder="Enter product name"
                                className="block w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-300 focus:border-blue-400 shadow-sm transition-all duration-200 hover:shadow-md"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Rolls per Bundle</label>
                        <div className="relative">
                            <input
                                type="number"
                                name="rouleaux_par_balle"
                                value={form.rouleaux_par_balle}
                                onChange={handleChange}
                                placeholder="Enter number of rolls"
                                className="block w-full px-4 py-3 border-2 border-gray-100 rounded-xl focus:ring-2 focus:ring-blue-300 focus:border-blue-400 shadow-sm transition-all duration-200 hover:shadow-md"
                                min="0"
                                required
                            />
                        </div>
                    </div>

                    {/* Footer buttons */}
                    <div className="flex justify-end space-x-4 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors duration-200 font-medium"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl shadow-lg hover:shadow-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium transform hover:-translate-y-0.5"
                        >
                            {initialData?.id ? 'Update Product' : 'Create Product'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}