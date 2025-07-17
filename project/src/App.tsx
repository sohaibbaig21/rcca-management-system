import { useState } from 'react';
import IntroScreen from './components/IntroScreen';
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';
import RCCAForm from './components/RCCAForm';
import RCCAList from './components/RCCAList';
import { Routes, Route, useNavigate } from 'react-router-dom';

function App() {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editingRCCA, setEditingRCCA] = useState<any>(null);

  const navigate = useNavigate();

  const handleIntroComplete = () => {
    navigate('/login');
  };

  const handleLogin = (userData: any, adminStatus: boolean) => {
    setUser(userData);
    setIsAdmin(adminStatus);
    navigate('/dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdmin(false);
    setEditingRCCA(null);
    navigate('/login');
  };

  const handleNewRCCA = () => {
    setEditingRCCA(null);
    navigate('/rcca/new');
  };

  const handleEditRCCA = (rcca: any) => {
    setEditingRCCA(rcca);
    navigate(`/rcca/${rcca._id || rcca.id}/edit`);
  };

  const handleViewRCCAs = () => {
    navigate('/rccas');
  };

  const handleBackToDashboard = () => {
    setEditingRCCA(null);
    navigate('/dashboard');
  };

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<IntroScreen onComplete={handleIntroComplete} onSkip={handleIntroComplete} />} />
        <Route path="/login" element={<LoginScreen onLogin={handleLogin} />} />
        <Route path="/dashboard" element={<Dashboard user={user} isAdmin={isAdmin} onLogout={handleLogout} onNewRCCA={handleNewRCCA} onViewRCCAs={handleViewRCCAs} />} />
        <Route path="/rcca/new" element={<RCCAForm user={user} isAdmin={isAdmin} onBack={handleBackToDashboard} editingRCCA={null} />} />
        <Route path="/rcca/:id/edit" element={<RCCAForm user={user} isAdmin={isAdmin} onBack={handleBackToDashboard} editingRCCA={editingRCCA} />} />
        <Route path="/rccas" element={<RCCAList user={user} isAdmin={isAdmin} onEdit={handleEditRCCA} onBack={handleBackToDashboard} />} />
      </Routes>
    </div>
  );
}

export default App;