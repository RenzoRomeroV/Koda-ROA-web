import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoot: React.FC = () => {
    const token = localStorage.getItem('koda_token');
    
    if (!token) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoot;
