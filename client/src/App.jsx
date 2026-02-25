import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import './App.css';

import Dashboard from './pages/Dashboard';
import PlayerPage from './pages/PlayerPage';
import MatchPage from './pages/MatchPage';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/player/:id" element={<PlayerPage />} />
      <Route path="/match/:id" element={<MatchPage />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
