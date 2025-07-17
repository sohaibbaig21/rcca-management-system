import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  BarChart3,
  Calendar,
  Search,
  LogOut,
  AlertCircle
} from 'lucide-react';
import { rccaService, userService } from '../services/api';
import ExcelUpload from './ExcelUpload';

interface DashboardProps {
  user: any;
  isAdmin: boolean;
  onLogout: () => void;
  onNewRCCA: () => void;
  onViewRCCAs: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  user, 
  isAdmin, 
  onLogout, 
  onNewRCCA, 
  onViewRCCAs 
}) => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rccas, setRccas] = useState<any[]>([]);
  const [rccaLoading, setRccaLoading] = useState(true);
  const [rccaError, setRccaError] = useState<string | null>(null);
  const [pendingRCCAs, setPendingRCCAs] = useState<any[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const dashboardStats = await rccaService.getDashboardStats();
        if (!dashboardStats || typeof dashboardStats !== 'object') {
          setError('Failed to load dashboard statistics.');
        } else {
          setStats(dashboardStats);
        }
      } catch (err) {
        setError('An error occurred while loading dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };

    loadStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchRCCAs = async () => {
      try {
        setRccaLoading(true);
        setRccaError(null);
        if (rccaService.getRCCAs) {
          const data = await rccaService.getRCCAs();
          setRccas(data);
          // Update stats with the real total RCCAs count
          setStats((prev: any) => ({ ...(prev || {}), totalRCCAs: data.length }));
        } else {
          setRccaError('RCCA fetch service not implemented.');
        }
      } catch (err) {
        setRccaError('Failed to load RCCA records.');
      } finally {
        setRccaLoading(false);
      }
    };
    fetchRCCAs();
  }, []);

  useEffect(() => {
    // For employees, load drafts and pendings from localStorage
    if (!isAdmin && user) {
      const loadPendingRCCAs = async () => {
        try {
          const drafts = await rccaService.getDrafts();
          const pendings = await rccaService.getPendingRCCAs();
          const userDrafts = drafts.filter((r: any) => r.createdBy === user.id);
          const userPendings = pendings.filter((r: any) => r.createdBy === user.id);
          setPendingRCCAs([...userDrafts, ...userPendings]);
        } catch (error) {
          console.error('Error loading pending RCCAs:', error);
          setPendingRCCAs([]);
        }
      };
      loadPendingRCCAs();
    }
  }, [isAdmin, user]);

  const handleUsersUploaded = async (users: any[]) => {
    try {
      const success = await userService.uploadUsers(users);
      if (success) {
        setSuccessMessage(`Successfully uploaded ${users.length} users to the system`);
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setError('Failed to upload users to the system');
      }
    } catch (error) {
      console.error('Error uploading users:', error);
      setError('Failed to upload users to the system');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 font-bold text-lg mb-2">{error}</p>
          <button onClick={() => window.location.reload()} className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg font-semibold">Reload</button>
        </div>
      </div>
    );
  }

  if (!stats || typeof stats !== 'object') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 font-bold text-lg mb-2">Dashboard data is unavailable.</p>
        </div>
      </div>
    );
  }

  const pendingApprovalCount = rccas.filter((r: any) => r.status === 'Submitted').length;
  const statCards = [
    {
      title: 'Total RCCAs',
      value: stats.totalRCCAs,
      icon: BarChart3,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Open / In Progress',
      value: stats.openInProgress,
      icon: Clock,
      color: 'bg-orange-500',
      textColor: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Overdue RCCAs',
      value: stats.overdue,
      icon: AlertTriangle,
      color: 'bg-red-500',
      textColor: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'Completed',
      value: stats.completed,
      icon: CheckCircle,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Pending Approval RCCAs',
      value: pendingApprovalCount,
      icon: AlertCircle,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-700',
      bgColor: 'bg-yellow-50'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">RCCA Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              {user && <span className="text-gray-700">Welcome, {user.name}</span>}
              <button
                onClick={onLogout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Message */}
        {successMessage && (
          <div className="bg-green-100 text-green-800 px-4 py-2 text-center font-semibold mb-4 rounded-lg">
            {successMessage}
          </div>
        )}

        {/* Excel Upload Component - Admin Only */}
        <ExcelUpload isAdmin={isAdmin} onUsersUploaded={handleUsersUploaded} />

        {/* Pending Approval RCCAs for Employees */}
        {!isAdmin && (
          <div className="bg-yellow-50 rounded-xl p-6 border border-yellow-200 mb-8">
            <h3 className="text-lg font-semibold text-yellow-900 mb-2">Pending Approval RCCAs ({pendingRCCAs.length})</h3>
            {pendingRCCAs.length === 0 ? (
              <div className="text-gray-500">No pending RCCAs. Save a draft or submit to see them here.</div>
            ) : (
              <ul className="divide-y divide-yellow-100">
                {pendingRCCAs.map((rcca: any) => (
                  <li key={rcca._id || rcca.id} className="py-2 flex justify-between items-center">
                    <span>
                      <span className="font-medium">{rcca.title || rcca.notificationNumber || rcca.id}</span>
                      <span className="ml-2 text-xs text-gray-500">[{rcca.status}]</span>
                    </span>
                    <span className="text-xs text-gray-400">Saved: {rcca.updatedAt ? new Date(rcca.updatedAt).toLocaleDateString() : '-'}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div key={index} className={`${stat.bgColor} rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                  <p className={`text-3xl font-bold ${stat.textColor}`}>{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* RCCA Records Table */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">RCCA Records</h3>
          {successMessage && (
            <div className="bg-green-100 text-green-800 px-4 py-2 text-center font-semibold mb-2">
              {successMessage}
            </div>
          )}
          {rccaLoading ? (
            <div>Loading RCCA records...</div>
          ) : rccaError ? (
            <div className="text-red-600">{rccaError}</div>
          ) : rccas.length === 0 ? (
            <div>No RCCA records found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notification #</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                    {isAdmin && <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {rccas.map((rcca) => (
                    <tr key={rcca._id}>
                      <td className="px-4 py-2 whitespace-nowrap">{rcca.notificationNumber}</td>
                      <td className="px-4 py-2 whitespace-nowrap">{rcca.sapEquipment}</td>
                      <td className="px-4 py-2 whitespace-nowrap">{rcca.problemDescription}</td>
                      <td className={`px-4 py-2 whitespace-nowrap ${rcca.status === 'Approved' ? 'text-green-700 font-bold' : ''}`}>{rcca.status || '-'}</td>
                      <td className="px-4 py-2 whitespace-nowrap">{rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : '-'}</td>
                      {isAdmin && (
                        <td className="px-4 py-2 whitespace-nowrap">
                          {(rcca.status === 'Draft' || rcca.status === 'Submitted') && (
                            <>
                              <button
                                onClick={async () => {
                                  await rccaService.approveRCCA({ ...rcca, status: 'Approved' });
                                  setSuccessMessage('RCCA has been approved');
                                  setTimeout(() => setSuccessMessage(null), 2000);
                                  // Refresh RCCA list
                                  if (rccaService.getRCCAs) {
                                    const data = await rccaService.getRCCAs();
                                    setRccas(data);
                                  }
                                }}
                                className="px-3 py-1 bg-green-600 text-white rounded mr-2 hover:bg-green-700"
                              >
                                Approve
                              </button>
                              <button
                                onClick={async () => {
                                  await rccaService.deleteRCCA(rcca._id || rcca.id, 'Rejected by admin');
                                  // Refresh RCCA list
                                  if (rccaService.getRCCAs) {
                                    const data = await rccaService.getRCCAs();
                                    setRccas(data);
                                  }
                                }}
                                className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Average Resolution Time */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Average Resolution Time</h3>
              <Calendar className="w-5 h-5 text-gray-400" />
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {stats.averageResolutionTime}
              </div>
              <p className="text-gray-600">Days</p>
            </div>
          </div>

          {/* Trend Chart */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Weekly Trend</h3>
              <TrendingUp className="w-5 h-5 text-gray-400" />
            </div>
            <div className="flex items-end justify-between h-24 space-x-1">
              {stats.weeklyTrend.map((value: number, index: number) => (
                <div
                  key={index}
                  className="bg-gradient-to-t from-red-500 to-red-400 rounded-t flex-1"
                  style={{ height: `${(value / Math.max(...stats.weeklyTrend)) * 100}%` }}
                  title={`Day ${index + 1}: ${value} RCCAs`}
                ></div>
              ))}
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <span key={day}>{day}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <button
            onClick={onNewRCCA}
            className="flex items-center justify-center gap-3 bg-red-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-red-700 transition-colors shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            Create New RCCA
          </button>
          
          <button
            onClick={onViewRCCAs}
            className="flex items-center justify-center gap-3 bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors border border-gray-200 shadow-lg hover:shadow-xl"
          >
            <Search className="w-5 h-5" />
            View & Filter RCCAs
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;