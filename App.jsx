import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './Layout';

// Pages
import Home from './Pages/Home';
import Dashboard from './Pages/Dashboard';
import Transactions from './Pages/Transactions';
import Members from './Pages/Membres';
import Reimbursements from './Pages/Reimbursements';
import Reports from './Pages/Reports';
import Community from './Pages/Community';
import Profile from './Pages/Profile';

import Settings from './Pages/Settings';
import Login from './Pages/Login';
import Signup from './Pages/Signup';

function App() {
    return (
        <Routes>
            <Route path="/" element={<Layout currentPageName="Home"><Home /></Layout>} />
            <Route path="/Dashboard" element={<Layout currentPageName="Dashboard"><Dashboard /></Layout>} />
            <Route path="/Transactions" element={<Layout currentPageName="Transactions"><Transactions /></Layout>} />
            <Route path="/Members" element={<Layout currentPageName="Members"><Members /></Layout>} />
            <Route path="/Reimbursements" element={<Layout currentPageName="Reimbursements"><Reimbursements /></Layout>} />
            <Route path="/Reports" element={<Layout currentPageName="Reports"><Reports /></Layout>} />
            <Route path="/Community" element={<Layout currentPageName="Community"><Community /></Layout>} />
            <Route path="/Profile" element={<Layout currentPageName="Profile"><Profile /></Layout>} />
            <Route path="/Settings" element={<Layout currentPageName="Settings"><Settings /></Layout>} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default App;
