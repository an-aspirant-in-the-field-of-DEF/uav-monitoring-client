import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DeviceListPage from './pages/DeviceListPage';
import MonitorPage from './pages/MonitorPage';
import SessionPage from './pages/SessionPage';
import LoginPage from './pages/LoginPage';

const PrivateRoute: React.FC<{ element: React.ReactElement }> = ({ element }) => {
  const token = localStorage.getItem('jwt_token');
  return token ? element : <Navigate to="/login" replace />;
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute element={<DeviceListPage />} />} />
        <Route path="/monitor/:deviceId" element={<PrivateRoute element={<MonitorPage />} />} />
        <Route path="/sessions/:deviceId" element={<PrivateRoute element={<SessionPage />} />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
