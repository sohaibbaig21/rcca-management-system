import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { FileText, X } from 'lucide-react';
import Dashboard from './components/Dashboard';
import RCCAForm from './components/RCCAForm';
import RCCAList from './components/RCCAList';
import LoginScreen from './components/LoginScreen';
import IntroScreen from './components/IntroScreen';
import Chatbot from './components/Chatbot';
import './index.css';

function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [showChatbot, setShowChatbot] = useState(false);
  const [showRCCAs, setShowRCCAs] = useState<{ rccas: any[], title: string } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const introCompleted = localStorage.getItem('introCompleted');
    
    console.log('App useEffect - savedUser:', savedUser);
    console.log('App useEffect - introCompleted:', introCompleted);
    
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setIsAdmin(userData.role === 'admin');
    }
    
    // For testing: Clear introCompleted to show intro screen
    if (!savedUser && introCompleted === 'true') {
      console.log('Clearing introCompleted for testing');
      localStorage.removeItem('introCompleted');
    }
    
    // Show intro by default, only hide if explicitly completed
    if (introCompleted === 'true') {
      console.log('Setting showIntro to false - intro completed');
      setShowIntro(false);
    } else {
      console.log('Setting showIntro to true - intro not completed');
      setShowIntro(true);
    }
    
    setIsLoading(false);
  }, []);

  // Listen for navigation events
  useEffect(() => {
    const handleNavigation = (event: CustomEvent) => {
      const path = event.detail;
      navigate(path);
    };

    window.addEventListener('navigate', handleNavigation as EventListener);
    
    return () => {
      window.removeEventListener('navigate', handleNavigation as EventListener);
    };
  }, [navigate]);

  const handleLogin = (userData: any) => {
    setUser(userData);
    setIsAdmin(userData.role === 'admin');
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem('user');
    localStorage.removeItem('introCompleted');
    setShowIntro(true); // Show intro after logout
  };

  const handleIntroComplete = () => {
    setShowIntro(false);
    localStorage.setItem('introCompleted', 'true');
  };

  // Function to reset intro state (for testing)
  const resetIntroState = () => {
    localStorage.removeItem('introCompleted');
    setShowIntro(true);
  };

  const handleNewRCCA = () => {
    // Navigate to new RCCA form
    navigate('/rcca-form');
  };

  const handleViewRCCAs = () => {
    // Navigate to RCCA list
    navigate('/rcca-list');
  };

  const handleBackToDashboard = () => {
    // Navigate back to dashboard
    navigate('/dashboard');
  };

  const handleShowChatbot = () => {
    setShowChatbot(true);
  };

  const handleShowRCCAs = (rccas: any[], title: string) => {
    setShowRCCAs({ rccas, title });
    setShowChatbot(false); // Close chatbot when showing RCCAs
  };

  const handleEditRCCA = (rcca: any) => {
    console.log('handleEditRCCA called with rcca:', rcca);
    // Store the RCCA data for editing first
    localStorage.setItem('editingRCCA', JSON.stringify(rcca));
    console.log('RCCA data stored in localStorage');
    // Navigate to RCCA form for editing
    navigate('/rcca-form');
    console.log('Navigating to /rcca-form for editing');
  };

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  console.log('App render - isLoading:', isLoading, 'showIntro:', showIntro, 'user:', user);

  if (showIntro) {
    console.log('Rendering IntroScreen');
    return <IntroScreen onComplete={handleIntroComplete} onSkip={handleIntroComplete} />;
  }

  if (!user) {
    console.log('Rendering LoginScreen');
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="App">
      <Routes>
        <Route 
          path="/" 
          element={
            <Dashboard 
              user={user} 
              isAdmin={isAdmin} 
              onLogout={handleLogout}
              onNewRCCA={handleNewRCCA}
              onViewRCCAs={handleViewRCCAs}
              onShowChatbot={handleShowChatbot}
            />
          } 
        />
        <Route 
          path="/dashboard" 
          element={
            <Dashboard 
              user={user} 
              isAdmin={isAdmin} 
              onLogout={handleLogout}
              onNewRCCA={handleNewRCCA}
              onViewRCCAs={handleViewRCCAs}
              onShowChatbot={handleShowChatbot}
            />
          } 
        />
        <Route 
          path="/dashboard/total-approved" 
          element={
            <Dashboard 
              user={user} 
              isAdmin={isAdmin} 
              onLogout={handleLogout}
              onNewRCCA={handleNewRCCA}
              onViewRCCAs={handleViewRCCAs}
              onShowChatbot={handleShowChatbot}
            />
          } 
        />
        <Route 
          path="/dashboard/drafts" 
          element={
            <Dashboard 
              user={user} 
              isAdmin={isAdmin} 
              onLogout={handleLogout}
              onNewRCCA={handleNewRCCA}
              onViewRCCAs={handleViewRCCAs}
              onShowChatbot={handleShowChatbot}
            />
          } 
        />
        <Route 
          path="/dashboard/approved" 
          element={
            <Dashboard 
              user={user} 
              isAdmin={isAdmin} 
              onLogout={handleLogout}
              onNewRCCA={handleNewRCCA}
              onViewRCCAs={handleViewRCCAs}
              onShowChatbot={handleShowChatbot}
            />
          } 
        />
        <Route 
          path="/dashboard/pending-approval" 
          element={
            <Dashboard 
              user={user} 
              isAdmin={isAdmin} 
              onLogout={handleLogout}
              onNewRCCA={handleNewRCCA}
              onViewRCCAs={handleViewRCCAs}
              onShowChatbot={handleShowChatbot}
            />
          } 
        />
        <Route 
          path="/dashboard/rejected" 
          element={
            <Dashboard 
              user={user} 
              isAdmin={isAdmin} 
              onLogout={handleLogout}
              onNewRCCA={handleNewRCCA}
              onViewRCCAs={handleViewRCCAs}
              onShowChatbot={handleShowChatbot}
            />
          } 
        />
        <Route 
          path="/rcca-form" 
          element={
            <RCCAForm 
              user={user} 
              isAdmin={isAdmin} 
              onBack={handleBackToDashboard}
              onShowChatbot={handleShowChatbot}
              editingRCCA={null}
            />
          } 
        />
        <Route 
          path="/rcca-list" 
          element={
            <RCCAList 
              user={user} 
              isAdmin={isAdmin} 
              onBack={handleBackToDashboard}
              onEdit={handleEditRCCA}
            />
          } 
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      
      {showChatbot && (
        <Chatbot 
          onClose={() => setShowChatbot(false)}
          onShowRCCAs={handleShowRCCAs}
        />
      )}
      
      {/* RCCAs Display Modal */}
      {showRCCAs && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileText className="w-8 h-8" />
                <h2 className="text-2xl font-bold">{showRCCAs.title}</h2>
              </div>
              <button
                onClick={() => setShowRCCAs(null)}
                className="text-white hover:text-gray-200 transition-colors p-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <div className="grid gap-4">
                {showRCCAs.rccas.map((rcca: any) => (
                  <div key={rcca._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg text-gray-900">
                        RCCA #{rcca.notificationNumber || rcca._id}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        rcca.status === 'Approved' ? 'text-green-600 bg-green-100' :
                        rcca.status === 'Rejected' ? 'text-red-600 bg-red-100' :
                        rcca.status === 'Draft' ? 'text-gray-600 bg-gray-100' :
                        'text-yellow-600 bg-yellow-100'
                      }`}>
                        {rcca.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div>
                        <strong>Problem:</strong> {rcca.problemStatement || rcca.mentionProblem || 'No problem statement'}
                      </div>
                      <div>
                        <strong>Department:</strong> {rcca.department || 'N/A'}
                      </div>
                      <div>
                        <strong>Factory:</strong> {rcca.factoryName || 'N/A'}
                      </div>
                      <div>
                        <strong>Created:</strong> {new Date(rcca.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => handleEditRCCA(rcca)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;