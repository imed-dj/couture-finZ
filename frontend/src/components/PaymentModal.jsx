// components/PaymentModal.jsx
import React, { useState } from 'react';

export default function PaymentModal({ isOpen, onClose, onSubmit, employeeId }) {
    const [amount, setAmount] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (amount && parseFloat(amount) > 0) {
            onSubmit(employeeId, parseFloat(amount));
            setAmount('');
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-md shadow-lg w-full max-w-sm">
                <h2 className="text-xl font-semibold mb-4">Effectuer un paiement</h2>
                <form onSubmit={handleSubmit}>
                    <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Montant à payer"
                        className="w-full border p-2 mb-4 rounded"
                    />
                    <div className="flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-300 rounded"
                        >
                            Annuler
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-green-600 text-white rounded"
                        >
                            Confirmer
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
