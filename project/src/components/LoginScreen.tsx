import React, { useState } from 'react';
import { User, Lock, LogIn, Shield, Star } from 'lucide-react';
import { authService } from '../services/api';
import { userService } from '../services/api';

interface LoginScreenProps {
  onLogin: (user: any, isAdmin: boolean) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [credentials, setCredentials] = useState({ id: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Generate random star positions
  const stars = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    animationDelay: Math.random() * 5,
    animationDuration: Math.random() * 3 + 2
  }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Prevent employee login if users not uploaded
    if (!isAdminLogin) {
      const hasUploaded = await userService.hasUploadedUsers();
      if (hasUploaded === false) {
        setError('Cannot login. Admin has not uploaded employee excel file');
        setLoading(false);
        return;
      }
    }

    try {
      const result = await authService.validateUser(credentials.id, credentials.password);
      
      if (result.isValid && result.user) {
        onLogin(result.user, isAdminLogin);
      } else {
        setError('Invalid credentials. Please check your ID and password.');
      }
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-black via-blue-950 to-blue-900">

 {/* Animated stars background */}
      <div className="absolute inset-0">
        
        {stars.map(star => (
          <div
            key={star.id}
            className="absolute bg-white rounded-full animate-pulse"
            style={{
              left: `${star.x}%`,
              top: `${star.y}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: `${star.animationDelay}s`,
              animationDuration: `${star.animationDuration}s`
            }}
          />
        ))}
      </div>

      {/* Moving star patterns */}
      <div className="absolute inset-0 opacity-30">
        <Star className="absolute top-20 left-20 w-8 h-8 text-white animate-spin" style={{ animationDuration: '8s' }} />
        <Star className="absolute top-40 right-32 w-6 h-6 text-red-200 animate-spin" style={{ animationDuration: '6s' }} />
        <Star className="absolute bottom-32 left-1/4 w-10 h-10 text-red-100 animate-spin" style={{ animationDuration: '10s' }} />
        <Star className="absolute bottom-20 right-20 w-7 h-7 text-white animate-spin" style={{ animationDuration: '7s' }} />
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen px-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 w-full max-w-md border border-white/20 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-4">
              {isAdminLogin ? (
                <Shield className="w-8 h-8 text-white" />
              ) : (
                <User className="w-8 h-8 text-white" />
              )}
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">
              {isAdminLogin ? 'Admin Login' : 'Employee Login'}
            </h2>
            <p className="text-red-100">
              {isAdminLogin ? 'Administrative Access' : 'Access your RCCA dashboard'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-white text-sm font-medium mb-2">
                User ID
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-300" />
                <input
                  type="text"
                  value={credentials.id}
                  onChange={(e) => setCredentials({ ...credentials, id: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-red-200 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  placeholder="Enter your ID"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-white text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-300" />
                <input
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-red-200 focus:outline-none focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-400/50 rounded-lg p-3">
                <p className="text-red-100 text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-red-600 py-3 rounded-xl font-semibold hover:bg-red-50 transition-colors duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button
              onClick={() => setIsAdminLogin(!isAdminLogin)}
              className="text-red-200 hover:text-white transition-colors duration-200 text-sm underline"
            >
              {isAdminLogin ? 'Switch to Employee Login' : 'Admin Login'}
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className="text-red-200 text-xs">
              Demo credentials: Any ID from the database with password "sohaibbaig29"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;