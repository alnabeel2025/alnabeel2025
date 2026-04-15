import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POSBalance from './pages/POSBalance';
import DeliveryBalance from './pages/DeliveryBalance';
import Branches from './pages/Branches';
import Drivers from './pages/Drivers';
import POSTerminals from './pages/POSTerminals';
import Reports from './pages/Reports';
import Users from './pages/Users';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/pos-balance" element={<POSBalance />} />
        <Route path="/delivery-balance" element={<DeliveryBalance />} />
        <Route path="/branches" element={<Branches />} />
        <Route path="/drivers" element={<Drivers />} />
        <Route path="/pos-terminals" element={<POSTerminals />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/users" element={<Users />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
