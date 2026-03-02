import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ColorModeProvider } from './context/ColorModeContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Campaigns from './pages/Campaigns';
import Influencers from './pages/Influencers';
import InfluencerCampaigns from './pages/InfluencerCampaigns';
import Calendar from './pages/Calendar';
import Approvals from './pages/Approvals';
import Settings from './pages/Settings';
import Analytics from './pages/Analytics';
import Customers from './pages/Customers';
import CustomerDetails from './pages/CustomerDetails';
import Competitors from './pages/Competitors';
import CreateCampaign from './pages/CreateCampaign';
import CampaignDetails from './pages/CampaignDetails';
import SocialIntelligence from './pages/SocialIntelligence';

function App() {
  return (
    <ColorModeProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/campaigns" element={<Campaigns />} />
            <Route path="/campaigns/:id" element={<CampaignDetails />} />
            <Route path="/create-campaign" element={<CreateCampaign />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/customers/:id" element={<CustomerDetails />} />
            <Route path="/competitors" element={<Competitors />} />
            <Route path="/influencers" element={<Influencers />} />
            <Route path="/influencer-campaigns" element={<InfluencerCampaigns />} />
            <Route path="/social-intelligence" element={<SocialIntelligence />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/approvals" element={<Approvals />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </ColorModeProvider>
  );
}

export default App;
