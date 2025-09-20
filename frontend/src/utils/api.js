// src/utils/api.js
const API_BASE =
    process.env.NODE_ENV === 'development'
        ? '' // uses proxy in dev
        : 'http://localhost:5000'; // direct API address in production

export default API_BASE;
