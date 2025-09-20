import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/produits';

export const fetchProduits = () => axios.get(API_BASE);
export const createProduit = (data) => axios.post(API_BASE, data);
export const updateProduit = (id, data) => axios.patch(`${API_BASE}/${id}`, data);
export const deleteProduit = (id) => axios.delete(`${API_BASE}/${id}`);
export const getProduit = (id) => axios.get(`${API_BASE}/${id}`);
