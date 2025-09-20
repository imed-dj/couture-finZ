import React from 'react';
import { HashRouter  as Router, Routes, Route} from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard'; // <-- à adapter selon l’emplacement réel du fichier
import Matlas from './pages/MatlaDashboard';
import Fsala from './pages/FsalaManager';
import Paiementy from './pages/EmployeePayment';
import Paiementh from './pages/EmployeeHPayment';

import ProductPage from "./pages/ProductPage";
import AchatsPage from "./pages/AchatsPage";
import Stocklist from "./pages/stocklist";
import EmployeeManagement from "./pages/EmployeeManagement";
import AdminEditUser from "./pages/AdminEditUser";
import HistoriquePresence from "./pages/HistoriquePresence";
import HistoriquePaiements from './pages/HistoriquePaiements';
import HistoriquePaiementsH from './pages/HistoriquePaiementsH';
import HistoriquePaiementsY from './pages/HistoriquePaiementsY';
import HistoriqueCompletPaiementsH from "./pages/HistoriqueCompletPaiementsH";
import HistoriqueCompletPaiementsy from "./pages/HistoriqueCompletPaiementsY";

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/matlas" element={<Matlas />} />
                <Route path="/Dashboard" element={<Dashboard />} /> {/* 👈 casse exacte */}
                <Route path="/employees" element={<EmployeeManagement/>} />

                <Route path="/fsala" element={<Fsala/>} />
                <Route path="/paiements-y" element={<Paiementy/>} />
                <Route path="/paiements-h" element={<Paiementh/>} />
                <Route path="/compte" element={<AdminEditUser/>} />
                <Route path="/historique-presence" element={<HistoriquePresence/>} />
                <Route path="/historique-paiementsj/:employeeId" element={<HistoriquePaiements />} />
                <Route path="/historique-paiementsh/:employeeId" element={<HistoriquePaiementsH />} />
                <Route path="/historique-paiementsy/:employeeId" element={<HistoriquePaiementsY />} />
                <Route path="/produits" element={<ProductPage />} />
                <Route path="/achats" element={<AchatsPage />} />
                <Route path="/stock" element={<Stocklist />} />


                <Route path="/allH" element={<HistoriqueCompletPaiementsH/>} />
                <Route path="/allY" element={<HistoriqueCompletPaiementsy/>} />
            </Routes>
        </Router>
    );
}

export default App;
