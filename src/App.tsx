import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginView from './ui/views/auth/login/LoginView';
import RegisterView from './ui/views/auth/register/RegisterView';
import RecoveryView from './ui/views/auth/recovery/RecoveryView';
import CompleteProfileView from './ui/views/auth/complete-profile/CompleteProfileView';
import ExpiredSubscriptionView from './ui/views/auth/expired/ExpiredSubscriptionView';
import DashboardLayout from './ui/layouts/DashboardLayout';
import HomeOverview from './ui/views/dashboard/home/HomeOverview';
import SearchesConfig from './ui/views/dashboard/config/SearchesConfig';
import SubscriptionView from './ui/views/dashboard/subscription/SubscriptionView';
import OpportunitiesView from './ui/views/dashboard/opportunities/OpportunitiesView';
import ProfileSettingsView from './ui/views/dashboard/profile/ProfileSettingsView';
import CompanyProfileView from './ui/views/dashboard/company/CompanyProfileView';
import ProtectedRoot from './ui/layouts/ProtectedRoot';




const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginView />} />
        <Route path="/register" element={<RegisterView />} />
        <Route path="/recovery" element={<RecoveryView />} />
        <Route path="/complete-profile" element={<CompleteProfileView />} />
        <Route path="/expired" element={<ExpiredSubscriptionView />} />
        
        {/* Dashboard Routes (Protected) */}
        <Route element={<ProtectedRoot />}>
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<HomeOverview />} />
            <Route path="opportunities" element={<OpportunitiesView />} />
            <Route path="searches" element={<SearchesConfig />} />
            <Route path="company" element={<CompanyProfileView />} />
            <Route path="subscription" element={<SubscriptionView />} />
            <Route path="profile" element={<ProfileSettingsView />} />
          </Route>
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />


      </Routes>
    </Router>
  );
}

export default App;
