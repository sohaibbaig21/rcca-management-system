import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  Users, 
  Users2,
  FileText, 
  Plus, 
  Search, 
  X, 
  Eye, 
  Download, 
  AlertCircle, 
  CheckCircle, 
  BarChart3,
  PieChart,
  Sun,
  Moon,
  Edit as EditIcon,
  Clock,
  Bell,
  Menu,
  Filter as FilterIcon,
  Trash2,
  MessageCircle,
  Book,
  BarChart,
  Upload
} from 'lucide-react';
import chatbotLogo from './chattbot-logo.png';
import { rccaService, userService, getNotifications, approveRCCA, rejectRCCA, markNotificationRead } from '../services/api';
import ExcelUpload from './ExcelUpload';
import RuleBook from './RuleBook';
import TeamManagement from './TeamManagement';
import RCCACharts from './RCCACharts';
import { useNavigate, useLocation } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { Line, Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend
} from 'chart.js';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ChartDataLabels from 'chartjs-plugin-datalabels';
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, ChartTooltip, Legend, ChartDataLabels);

// Tooltip Component with new design
const Tooltip: React.FC<{ content: string; children: React.ReactNode }> = ({ content, children }) => {
  return (
    <div className="tooltip-container" style={{ 
      display: 'inline-block', 
      position: 'relative',
      cursor: 'help'
    }}>
      {children}
      <div className="tooltip" style={{
        position: 'absolute',
        bottom: '100%',
        left: '50%',
        transform: 'translateX(-50%)',
        marginBottom: '8px',
        padding: '8px 12px',
        background: 'rgba(75, 85, 99, 0.95)',
        color: 'white',
        borderRadius: '6px',
        fontSize: '12px',
        lineHeight: '1.4',
        opacity: 0,
        visibility: 'hidden',
        transition: 'opacity 0.2s, visibility 0.2s',
        zIndex: 1000,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        width: '280px',
        textAlign: 'left',
        wordWrap: 'break-word',
        whiteSpace: 'normal'
      }}>
        {content}
        <div style={{
          position: 'absolute',
          top: '100%',
          left: '50%',
          transform: 'translateX(-50%)',
          border: '4px solid transparent',
          borderTopColor: 'rgba(75, 85, 99, 0.95)'
        }}></div>
      </div>
      <style>{`
        .tooltip-container:hover .tooltip {
          opacity: 1 !important;
          visibility: visible !important;
        }
      `}</style>
    </div>
  );
};

interface DashboardProps {
  user: any;
  isAdmin: boolean;
  onLogout: () => void;
  onNewRCCA: () => void;
  onViewRCCAs: () => void;
  onShowChatbot: () => void;
}

const factoryOptions = ['DPL 1', 'DPL 2', 'URIL'];
const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const factoryColors: Record<string, string> = {
  'DPL 1': 'rgba(156, 39, 176, 1)',
  'DPL 2': 'rgba(33, 150, 243, 1)',
  'URIL': 'rgba(255, 152, 0, 1)'
};

const Dashboard: React.FC<DashboardProps> = ({ user, isAdmin, onLogout, onNewRCCA, onViewRCCAs, onShowChatbot }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [rccas, setRccas] = useState<any[]>([]);
  const [pendingRCCAs, setPendingRCCAs] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showExcelUpload, setShowExcelUpload] = useState(false);
  const [showHamburgerMenu, setShowHamburgerMenu] = useState(false);
  const [viewingRCCA, setViewingRCCA] = useState<any>(null);
  const [selectedImage, setSelectedImage] = useState<{ url: string; description: string; type: string } | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [selectedPieFactory, setSelectedPieFactory] = useState('All');
  const [selectedEmployeeFactory, setSelectedEmployeeFactory] = useState('All');
  const [selectedParetoFactory, setSelectedParetoFactory] = useState('All');
  const [topN, setTopN] = useState(10);
  const [currentEmployeePage, setCurrentEmployeePage] = useState(1);
  const [showPieModal, setShowPieModal] = useState(false);
  const [showTrendModal, setShowTrendModal] = useState(false);
  const [trendPeriod, setTrendPeriod] = useState<'Custom' | 'All Time'>('Custom');
  const [trendCustomRange, setTrendCustomRange] = useState<{ from: Date; to: Date } | null>(() => {
    // Default to last 7 days
    const to = new Date();
    const from = new Date();
    from.setDate(to.getDate() - 6);
    from.setHours(0, 0, 0, 0);
    to.setHours(23, 59, 59, 999);
    return { from, to };
  });
  const [selectedTrendFactory, setSelectedTrendFactory] = useState('All');
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [complaintForm, setComplaintForm] = useState({
    id: user?.id || '',
    name: user?.name || '',
    issue: ''
  });
  const [showTotalRCCAsSection, setShowTotalRCCAsSection] = useState(false);
  const [showPendingApprovalSection, setShowPendingApprovalSection] = useState(false);
  const [showApprovedSection, setShowApprovedSection] = useState(false);
  const [showDraftsSection, setShowDraftsSection] = useState(false);
  const [showRejectedSection, setShowRejectedSection] = useState(false);
  const [showRuleBook, setShowRuleBook] = useState(false);
  const [showTeamManagement, setShowTeamManagement] = useState(false);
  const [showCharts, setShowCharts] = useState(false);
  const [chartType, setChartType] = useState<'total-approved' | 'drafts' | 'approved' | 'pending-approval' | 'rejected'>('total-approved');

  // Pareto chart data and options
  const paretoData = useMemo(() => {
    let filtered = rccas;
    if (selectedParetoFactory !== 'All') {
      filtered = filtered.filter(r => r.factoryName === selectedParetoFactory);
    }
    const errorCategoryOptions = [
      'Human Error', 'Equipment Failure', 'Process Deviation', 'Material Defect',
      'External Factors', 'Design Flaw', 'Maintenance Lapse', 'Measurement Error',
      'Training Gap', 'Communication Failure', 'Documentation Error', 'Software/Control Error',
      'Environmental Condition', 'Logistics/Handling Issue', 'Time Constraint', 'Unknown'
    ];
    const counts: Record<string, number> = {};
    for (const cat of errorCategoryOptions) counts[cat] = 0;
    for (const r of filtered) {
      if (r.errorCategory && errorCategoryOptions.includes(r.errorCategory)) {
        counts[r.errorCategory]++;
      }
    }
    const sorted = Object.entries(counts)
      .filter(([cat, count]) => count > 0)
      .sort((a, b) => b[1] - a[1]);
    const labels = sorted.map(([cat]) => cat);
    const data = sorted.map(([, count]) => count);
    const total = data.reduce((a, b) => a + b, 0);
    let cumSum = 0;
    const cumulative = data.map(v => {
      cumSum += v;
      return Math.round((cumSum / total) * 100);
    });
    return {
      labels,
      datasets: [
        {
          type: 'bar' as const,
          label: 'RCCAs',
          data,
          backgroundColor: '#D84315',
          borderColor: '#D84315',
          borderWidth: 2,
          yAxisID: 'y',
          barPercentage: 0.6,
          categoryPercentage: 0.6,
          order: 1,
        },
        {
          type: 'line' as const,
          label: 'Cumulative %',
          data: cumulative,
          borderColor: 'rgba(54, 162, 235, 1)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          yAxisID: 'y1',
          fill: false,
          tension: 0.3,
          pointRadius: 3,
          order: 99,
        },
      ],
    };
  }, [rccas, selectedParetoFactory]);

  const paretoOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        position: 'top' as const,
        labels: {
          font: {
            weight: 'bold' as const
          }
        }
      },
      title: {
        display: true,
        text: 'Pareto Chart: Error Categories',
        font: {
          weight: 'bold' as const
        }
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            if (context.dataset.type === 'line') {
              return `Cumulative: ${context.parsed.y}%`;
            }
            return `Count: ${context.parsed.y}`;
          },
        },
      },
      datalabels: {
        display: false
      } as any,
    },
    layout: {
      padding: { top: 30, bottom: 10 }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { 
          display: true, 
          text: 'RCCA Count',
          font: {
            weight: 'bold' as const
          }
        },
        ticks: {
          stepSize: 1,
          callback: function(value: any) {
            if (value >= 0) return value;
            return '';
          },
          font: {
            weight: 'bold' as const
          }
        },
        min: 0,
      },
      y1: {
        beginAtZero: true,
        position: 'right' as const,
        grid: { drawOnChartArea: false },
        title: { 
          display: true, 
          text: 'Cumulative %',
          font: {
            weight: 'bold' as const
          }
        },
        min: 0,
        max: 100,
        ticks: { 
          stepSize: 20,
          font: {
            weight: 'bold' as const
          }
        },
      },
      x: {
        ticks: {
          font: {
            weight: 'bold' as const
          }
        }
      }
    },
  };

  // Fetch dashboard stats and initial data
  useEffect(() => {
    const loadStats = async () => {
      try {
        const dashboardStats = await rccaService.getDashboardStats();
        setStats(dashboardStats);
      } catch (error) {
        console.error('Error loading stats:', error);
      }
    };

    const fetchRCCAs = async () => {
      try {
        const data = await rccaService.getRCCAs();
        setRccas(data);
      } catch (error) {
        console.error('Error fetching RCCAs:', error);
      }
    };

    const fetchPendingRCCAs = async () => {
      console.log('Initial fetchPendingRCCAs called, isAdmin:', isAdmin, 'user:', user);
      try {
        if (isAdmin) {
          const [submittedRCCAs, draftRCCAs] = await Promise.all([
            rccaService.getSubmittedRCCAs(),
            rccaService.getDraftRCCAs()
          ]);
          console.log('Initial Admin - submittedRCCAs:', submittedRCCAs);
          console.log('Initial Admin - draftRCCAs:', draftRCCAs);
          // Combine submitted and draft RCCAs
          setPendingRCCAs([...submittedRCCAs, ...draftRCCAs]);
        } else if (user) {
          const [submittedRCCAs, draftRCCAs] = await Promise.all([
            rccaService.getSubmittedRCCAs(),
            rccaService.getDraftRCCAs()
          ]);
          console.log('Initial Employee - all submittedRCCAs:', submittedRCCAs);
          console.log('Initial Employee - all draftRCCAs:', draftRCCAs);
          
          // Filter both submitted and draft RCCAs for the current user
          const userSubmittedRCCAs = submittedRCCAs.filter(r => {
            const rccaCreatedBy = String(r.createdBy || '').trim();
            const currentUserId = String(user.id || '').trim();
            console.log('Initial Comparing submitted:', rccaCreatedBy, 'with:', currentUserId);
            return rccaCreatedBy === currentUserId;
          });
          
          const userDraftRCCAs = draftRCCAs.filter(r => {
            const rccaCreatedBy = String(r.createdBy || '').trim();
            const currentUserId = String(user.id || '').trim();
            console.log('Initial Comparing draft:', rccaCreatedBy, 'with:', currentUserId);
            return rccaCreatedBy === currentUserId;
          });
          
          console.log('Initial Employee - filtered userSubmittedRCCAs:', userSubmittedRCCAs);
          console.log('Initial Employee - filtered userDraftRCCAs:', userDraftRCCAs);
          setPendingRCCAs([...userSubmittedRCCAs, ...userDraftRCCAs]);
        }
      } catch (error) {
        console.error('Error fetching pending RCCAs:', error);
      }
    };

    const loadAllData = async () => {
      try {
        await Promise.all([loadStats(), fetchRCCAs(), fetchPendingRCCAs()]);
        setLoading(false);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
        setLoading(false);
      }
    };

    loadAllData();
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, [isAdmin, user]);

  // Fetch all users
  useEffect(() => { 
    userService.getAllUsers().then(users => {
      console.log('Loaded users:', users); // Debug log
      // Log all users with their factories
      users.forEach(user => {
        console.log(`User: ${user.name}, ID: ${user.id}, Factory: ${user.factory}`);
      });
      setUsers(users); // Store users in state
    }); 
  }, []);

  // Fetch notifications
  useEffect(() => {
    if (user && user.id) getNotifications(user.id).then(setNotifications);
  }, [user]);

  // Debug: Log pendingRCCAs changes
  useEffect(() => {
    console.log('pendingRCCAs state changed:', pendingRCCAs);
    console.log('pendingRCCAs.length:', pendingRCCAs.length);
  }, [pendingRCCAs]);

  // Listen for RCCA submission events and refresh data
  useEffect(() => {
    const handleRCCASubmitted = () => {
      console.log('RCCA submitted event received - refreshing all data...');
      // Immediately refresh all data
      refreshDashboardData();
      refreshPendingRCCAs();
      
      // Additional refresh after a short delay to ensure backend changes are reflected
      setTimeout(() => {
        console.log('Delayed refresh after submission...');
        refreshDashboardData();
        refreshPendingRCCAs();
      }, 1000);
      
      // Additional refresh after 3 seconds to ensure backend changes are reflected
      setTimeout(() => {
        console.log('Final refresh after 3 seconds...');
        refreshDashboardData();
        refreshPendingRCCAs();
      }, 3000);
      
      // Show success notification
      addNotification({ 
        type: 'success', 
        message: 'RCCA submitted successfully. Dashboard data has been refreshed.' 
      });
    };

    const handleRCCAResubmitted = (event: any) => {
      const rccaId = event.detail?.rccaId;
      console.log('RCCA resubmitted event received:', rccaId);
      if (rccaId) {
        console.log('Before resubmission - Rejected count:', rccas.filter(r => r.status === 'Rejected').length);
        console.log('Before resubmission - Pending count:', pendingRCCAs.length);
        
        // Immediately update the RCCA status to Resubmitted in local state
        setRccas(prev => {
          const updated = prev.map(r => 
            (r._id || r.id) === rccaId 
              ? { ...r, status: 'Resubmitted' }
              : r
          );
          console.log('After resubmission - Rejected count:', updated.filter(r => r.status === 'Rejected').length, 'rejected RCCAs');
          return updated;
        });
        
        // Immediately refresh pending RCCAs to show the new submission
        console.log('Immediately refreshing pending RCCAs...');
        refreshPendingRCCAs();
        
        // Force refresh all data to ensure proper state from backend
        setTimeout(() => {
          console.log('Refreshing dashboard data after 500ms...');
          refreshDashboardData();
          refreshPendingRCCAs();
        }, 500);
        
        // Additional refresh after 1 second to ensure backend changes are reflected
        setTimeout(() => {
          console.log('Final refresh after 1 second...');
          refreshDashboardData();
          refreshPendingRCCAs();
          
          // Log the final counts for debugging
          console.log('Final counts after resubmission:');
          console.log('- Rejected count:', rccas.filter(r => r.status === 'Rejected').length);
          console.log('- Pending count:', pendingRCCAs.length);
          
          // Show success notification to user
          addNotification({ 
            type: 'success', 
            message: 'RCCA resubmitted successfully. The rejected count has decreased and the RCCA is now pending approval.' 
          });
        }, 1000);
      }
    };

    // Listen for custom events when RCCA is submitted or resubmitted
    window.addEventListener('rcca-submitted', handleRCCASubmitted);
    window.addEventListener('rcca-resubmitted', handleRCCAResubmitted);
    
    // Periodic refresh for pending RCCAs (every 30 seconds)
    const interval = setInterval(() => {
      refreshPendingRCCAs();
    }, 30000);

    return () => {
      window.removeEventListener('rcca-submitted', handleRCCASubmitted);
      window.removeEventListener('rcca-resubmitted', handleRCCAResubmitted);
      clearInterval(interval);
    };
  }, [user, isAdmin]);

  // Handle URL-based state management
  useEffect(() => {
    const path = location.pathname;
    console.log('URL changed to:', path); // Debug log
    
    if (path === '/dashboard/rejected') {
      console.log('Setting rejected section to true');
      setShowRejectedSection(true);
    } else if (path === '/dashboard/pending-approval') {
      console.log('Setting pending approval section to true');
      setShowPendingApprovalSection(true);
    } else if (path === '/dashboard/approved') {
      console.log('Setting approved section to true');
      setShowApprovedSection(true);
    } else if (path === '/dashboard/drafts') {
      console.log('Setting drafts section to true');
      setShowDraftsSection(true);
    } else if (path === '/dashboard/total-approved') {
      console.log('Setting total RCCAs section to true');
      setShowTotalRCCAsSection(true);
    } else if (path === '/dashboard') {
      console.log('On main dashboard - resetting all sections');
      // Reset all sections when on main dashboard
      setShowRejectedSection(false);
      setShowPendingApprovalSection(false);
      setShowApprovedSection(false);
      setShowDraftsSection(false);
      setShowTotalRCCAsSection(false);
    }
  }, [location.pathname]);

  // Listen for navigation events from App component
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

  // Refresh pending RCCAs function
  const refreshPendingRCCAs = async () => {
    console.log('refreshPendingRCCAs called, isAdmin:', isAdmin, 'user:', user);
    try {
      if (isAdmin) {
        const [submittedRCCAs, draftRCCAs] = await Promise.all([
          rccaService.getSubmittedRCCAs(),
          rccaService.getDraftRCCAs()
        ]);
        console.log('Admin - submittedRCCAs:', submittedRCCAs);
        console.log('Admin - submittedRCCAs count:', submittedRCCAs.length);
        console.log('Admin - draftRCCAs:', draftRCCAs);
        console.log('Admin - draftRCCAs count:', draftRCCAs.length);
        setPendingRCCAs([...submittedRCCAs, ...draftRCCAs]);
      } else if (user) {
        const [submittedRCCAs, draftRCCAs] = await Promise.all([
          rccaService.getSubmittedRCCAs(),
          rccaService.getDraftRCCAs()
        ]);
        console.log('Employee - all submittedRCCAs:', submittedRCCAs);
        console.log('Employee - all submittedRCCAs count:', submittedRCCAs.length);
        console.log('Employee - all draftRCCAs:', draftRCCAs);
        console.log('Employee - all draftRCCAs count:', draftRCCAs.length);
        
        const userSubmittedRCCAs = submittedRCCAs.filter(r => {
          const rccaCreatedBy = String(r.createdBy || '').trim();
          const currentUserId = String(user.id || '').trim();
          console.log('Comparing submitted:', rccaCreatedBy, 'with:', currentUserId);
          return rccaCreatedBy === currentUserId;
        });
        
        const userDraftRCCAs = draftRCCAs.filter(r => {
          const rccaCreatedBy = String(r.createdBy || '').trim();
          const currentUserId = String(user.id || '').trim();
          console.log('Comparing draft:', rccaCreatedBy, 'with:', currentUserId);
          return rccaCreatedBy === currentUserId;
        });
        
        console.log('Employee - filtered userSubmittedRCCAs:', userSubmittedRCCAs);
        console.log('Employee - filtered userSubmittedRCCAs count:', userSubmittedRCCAs.length);
        console.log('Employee - filtered userDraftRCCAs:', userDraftRCCAs);
        console.log('Employee - filtered userDraftRCCAs count:', userDraftRCCAs.length);
        setPendingRCCAs([...userSubmittedRCCAs, ...userDraftRCCAs]);
      }
    } catch (error) {
      console.error('Error in refreshPendingRCCAs:', error);
    }
  };

  // Refresh all data when needed
  const refreshDashboardData = async () => {
    try {
      // Refresh RCCAs - include rejected ones for chart purposes
      const data = await rccaService.getRCCAs();
      setRccas(data);
      
      // Refresh pending RCCAs
      await refreshPendingRCCAs();
      
      // Refresh stats
      const dashboardStats = await rccaService.getDashboardStats();
      setStats(dashboardStats);
    } catch (error) {
      console.error('Error refreshing dashboard data:', error);
    }
  };

  // Helper: userId to name
  const userIdToName = (id: string) => {
    const u = users.find(u => String(u.id).trim() === String(id).trim());
    // Debug log for specific employee
    if (id && u?.name === 'farjad') {
      console.log('userIdToName debug for farjad:', { id, user: u });
    }
    return u ? u.name : id;
  };

  // Helper: userId to name with factory
  const userIdToNameWithFactory = (id: string) => {
    const u = users.find(u => String(u.id).trim() === String(id).trim());
    if (!u) return id;
    return `${u.name} (${u.factory || 'DPL 1'})`;
  };

  // Helper: can user edit RCCA
  const canUserEditRCCA = (rcca: any): boolean => {
    if (!user) return false;
    
    // For draft status: Always allow editing
    if (rcca.status === 'Draft') {
      return true;
    }
    
    // For rejected status: Creator can always edit
    if (rcca.status === 'Rejected') {
      return String(rcca.createdBy).trim() === String(user.id).trim();
    }
    
    // Check if RCCA has the new permission system
    if (rcca.editingPermissions) {
      const permissions = rcca.editingPermissions;
      
      // Creator always has permission
      if (permissions.creator === user.id) {
        return true;
      }
      
      // Admins have permission
      if (isAdmin && permissions.admins.includes(user.id)) {
        return true;
      }
      
      // For submitted status: Only creator and admins can edit
      if (rcca.status !== 'Draft') {
        return false; // Only creator and admins handled above
      }
      
      return false;
    }
    
    // Fallback for old RCCAs without permission system
    if (isAdmin) {
      // If approved, only allow editing within 7 days of approval
      if (rcca.status === 'Approved') {
        // Try to get the approval date
        const approvedDate = rcca.approvedAt || rcca.updatedAt || rcca.completedAt || rcca.createdAt;
        if (!approvedDate) return false;
        const approvedTime = new Date(approvedDate).getTime();
        const now = Date.now();
        const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
        if (now - approvedTime > sevenDaysMs) {
          return false;
        }
      }
      return true;
    }
    if (String(rcca.createdBy).trim() === String(user.id).trim()) return true;
    if (rcca.assignedMembers && Array.isArray(rcca.assignedMembers)) {
      return rcca.assignedMembers.some((member: any) => {
        const memberId = typeof member === 'string' ? member : member.id;
        return String(memberId).trim() === String(user.id).trim();
      });
    }
    return false;
  };
  
  // Trend chart data functions
  function getStartOfWeek(date: Date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function getStartOfMonth(date: Date) {
    const d = new Date(date);
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function getTrendLine(rccas: Array<any>, factory?: string, period: 'Custom' | 'All Time' = 'Custom', customRange?: { from: Date; to: Date } | null) {
    let start: Date;
    let dataPoints: number;
    let timeWindow: number;
    
    if (period === 'All Time') {
      // For all time, we'll group by months to show a reasonable trend
      const allRccas = rccas.filter(r => r.createdAt);
      if (allRccas.length === 0) return Array(12).fill(0);
      
      const dates = allRccas.map(r => new Date(r.createdAt)).sort((a, b) => a.getTime() - b.getTime());
      const earliest = dates[0];
      const latest = dates[dates.length - 1];
      
      // Calculate months between earliest and latest
      const monthsDiff = (latest.getFullYear() - earliest.getFullYear()) * 12 + (latest.getMonth() - earliest.getMonth()) + 1;
      dataPoints = Math.max(12, Math.min(monthsDiff, 24)); // Between 12 and 24 months
      
      start = new Date(earliest.getFullYear(), earliest.getMonth(), 1);
      timeWindow = dataPoints * 30 * 24 * 60 * 60 * 1000; // Approximate
    } else if (period === 'Custom' && customRange) {
      start = new Date(customRange.from);
      dataPoints = Math.max(1, Math.floor((customRange.to.getTime() - customRange.from.getTime()) / (24 * 60 * 60 * 1000)) + 1);
      timeWindow = (customRange.to.getTime() - customRange.from.getTime()) + 24 * 60 * 60 * 1000;
    } else {
      // Default to custom range
      start = customRange ? new Date(customRange.from) : new Date();
      dataPoints = 7;
      timeWindow = 7 * 24 * 60 * 60 * 1000;
    }
    
    const trend = Array(dataPoints).fill(0);
    rccas.forEach((rcca: any) => {
      if (!rcca.createdAt) return;
      
      // Get factory name from RCCA, with fallback to user's factory
      let rccaFactory = rcca.factoryName || '';
      if (!rccaFactory && rcca.createdBy) {
        // Try to find user and get their factory
        const user = users.find(u => String(u.id).trim() === String(rcca.createdBy).trim());
        rccaFactory = user?.factory || 'DPL 1';
      }
      
      const rccaFactoryNormalized = rccaFactory.trim().toLowerCase();
      const filterFactory = (factory || '').trim().toLowerCase();
      
      // Apply factory filter
      if (factory && rccaFactoryNormalized !== filterFactory) {
        console.log(`Filtering out RCCA from factory ${rccaFactory} (selected: ${factory})`);
        return;
      }
      
      const created = new Date(rcca.createdAt);
      
      if (period === 'All Time') {
        // For all time, group by month
        const monthIndex = (created.getFullYear() - start.getFullYear()) * 12 + (created.getMonth() - start.getMonth());
        if (monthIndex >= 0 && monthIndex < dataPoints) {
          trend[monthIndex]++;
        }
      } else if (created >= start && created < new Date(start.getTime() + timeWindow)) {
        // For custom range, group by day
        const index = Math.floor((created.getTime() - start.getTime()) / (24 * 60 * 60 * 1000));
        if (index >= 0 && index < dataPoints) {
          trend[index]++;
        }
      }
    });
    return trend;
  }

  // Department chart data
  const departmentChartData = useMemo(() => {
    // Filter RCCAs based on selected factory and exclude those without departments
    const filteredRccas = selectedPieFactory === 'All' 
      ? rccas.filter(r => r.department && r.department.trim() !== '')
      : rccas.filter(r => r.factoryName === selectedPieFactory && r.department && r.department.trim() !== '');

    // Count RCCAs by department
    const departmentCounts: { [key: string]: number } = {};
    filteredRccas.forEach(rcca => {
      const dept = rcca.department.trim();
      departmentCounts[dept] = (departmentCounts[dept] || 0) + 1;
    });

    // Convert to chart data format
    const departments = Object.keys(departmentCounts);
    const counts = Object.values(departmentCounts);
    
    // Blue color palette for departments
    const colors = [
      '#001141', // Darkest blue
      '#001d6c', // Very dark blue
      '#4589ff', // Medium blue
      '#0f62fe', // Blue
      '#0043ce', // Dark blue
      '#002d9c', // Darker blue
      '#78a9ff ', // Medium Light  blue
      '#a6c8ff'  // Light blue
    ];

    return {
      labels: departments,
      datasets: [{
        data: counts,
        backgroundColor: departments.map((_, index) => colors[index % colors.length]),
        borderColor: departments.map((_, index) => colors[index % colors.length]),
        borderWidth: 2,
        hoverBorderColor: departments.map((_, index) => colors[index % colors.length]),
        hoverBorderWidth: 3,
        borderRadius: 4,
        borderSkipped: false,
      }]
    };
  }, [rccas, selectedPieFactory]);

  // Get the appropriate department chart data
  const currentDepartmentChartData = useMemo(() => {
    return departmentChartData;
  }, [departmentChartData]);

  const departmentChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { 
        display: false // Hide legend for bar chart
      },
      title: { 
        display: false 
      },
      tooltip: {
        backgroundColor: 'rgba(75, 85, 99, 0.95)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#ffffff',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed.y;
            return `${label}: ${value}`;
          }
        }
      },
      datalabels: {
        display: true,
        anchor: 'end',
        align: 'top',
        offset: 5,
        color: '#374151',
        font: {
          weight: 'bold' as const,
          size: 12
        },
        formatter: (value: any) => {
          return value > 0 ? value : '';
        }
      } as any
    },
    animation: {
      duration: 1000
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 12,
            weight: 'bold' as const
          }
        }
      },
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 12,
            weight: 'bold' as const
          },
          maxRotation: 45,
          minRotation: 0
        }
      }
    },
    elements: {
      bar: {
        borderRadius: 4,
        borderSkipped: false,
      }
    }
  }), []);

  const chartData = useMemo(() => {
    console.log('Trend Chart Data - selectedTrendFactory:', selectedTrendFactory);
    console.log('Available RCCAs for trend:', rccas.length);
    console.log('Available users for trend:', users.length);
    
    let labels: string[] = [];
    let dataPoints = 7;
    
    if (trendPeriod === 'All Time') {
      // For all time, group by months
      const allRccas = rccas.filter(r => r.createdAt);
      if (allRccas.length === 0) {
        dataPoints = 12;
        labels = Array.from({ length: 12 }, (_, i) => {
          const d = new Date();
          d.setMonth(d.getMonth() - 11 + i);
          return d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
        });
      } else {
        const dates = allRccas.map(r => new Date(r.createdAt)).sort((a, b) => a.getTime() - b.getTime());
        const earliest = dates[0];
        const latest = dates[dates.length - 1];
        const monthsDiff = (latest.getFullYear() - earliest.getFullYear()) * 12 + (latest.getMonth() - earliest.getMonth()) + 1;
        dataPoints = Math.max(12, Math.min(monthsDiff, 24));
        
        labels = Array.from({ length: dataPoints }, (_, i) => {
          const d = new Date(earliest.getFullYear(), earliest.getMonth() + i, 1);
          return d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
        });
      }
    } else if (trendPeriod === 'Custom' && trendCustomRange) {
      // For custom range, group by days
      const from = trendCustomRange.from;
      const to = trendCustomRange.to;
      dataPoints = Math.max(1, Math.floor((to.getTime() - from.getTime()) / (24 * 60 * 60 * 1000)) + 1);
      labels = Array.from({ length: dataPoints }, (_, i) => {
        const d = new Date(from);
        d.setDate(from.getDate() + i);
        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      });
    } else {
      // Default fallback
      dataPoints = 7;
      labels = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - 6 + i);
        return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
      });
    }
    
    if (selectedTrendFactory === 'All') {
      return {
        labels,
        datasets: factoryOptions.map(fac => ({
          label: fac,
          data: getTrendLine(rccas, fac, trendPeriod, trendCustomRange),
          borderColor: factoryColors[fac],
          backgroundColor: factoryColors[fac],
          borderWidth: 2,
          borderRadius: 4,
          borderSkipped: false,
          hoverBorderWidth: 3,
          hoverBackgroundColor: factoryColors[fac] + 'CC'
        }))
      };
    } else {
      return {
        labels,
        datasets: [
          {
            label: selectedTrendFactory,
            data: getTrendLine(rccas, selectedTrendFactory, trendPeriod, trendCustomRange),
            borderColor: factoryColors[selectedTrendFactory],
            backgroundColor: factoryColors[selectedTrendFactory],
            borderWidth: 2,
            borderRadius: 4,
            borderSkipped: false,
            hoverBorderWidth: 3,
            hoverBackgroundColor: factoryColors[selectedTrendFactory] + 'CC'
          }
        ]
      };
    }
  }, [rccas, selectedTrendFactory, trendPeriod, trendCustomRange, users]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: {
        right: 20,
        left: 10,
        top: 10,
        bottom: 10
      }
    },
    plugins: {
      legend: { 
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          padding: 8,
          font: {
            size: 12,
            weight: 'bold' as const
          }
        }
      },
      title: { display: false },
      tooltip: {
        backgroundColor: 'rgba(75, 85, 99, 0.95)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#ffffff',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: (context: any) => {
            const label = context.dataset.label || '';
            const value = context.parsed.x;
            return `${label}: ${value}`;
          }
        }
      },
      datalabels: {
        display: true,
        anchor: 'end',
        align: 'top',
        offset: 5,
        color: '#374151',
        font: {
          weight: 'bold' as const,
          size: 11
        },
        formatter: (value: any) => {
          return value > 0 ? value : '';
        }
      } as any
    },
    indexAxis: 'y' as const,
    scales: {
      x: {
        beginAtZero: true,
        ticks: { 
          stepSize: 1,
          color: '#6B7280',
          font: {
            size: 11,
            weight: 'bold' as const
          }
        },
        grid: {
          display: true,
          color: 'rgba(0, 0, 0, 0.1)',
          drawBorder: false
        },
        border: {
          display: false
        }
      },
      y: {
        ticks: {
          maxRotation: trendPeriod === 'All Time' ? 45 : 0,
          minRotation: 0,
          color: '#374151',
          font: {
            size: 11,
            weight: 'bold' as const
          }
        },
        grid: {
          display: false
        },
        border: {
          display: false
        }
      }
    },
    elements: {
      bar: {
        borderRadius: 4,
        borderSkipped: false,
      }
    }
  } as any), [trendPeriod]);

  // Employee RCCA Statistics - Grouped Bar Chart data
  const employeeRCCAChartData = useMemo(() => {
    console.log('Employee RCCA Chart Data - selectedEmployeeFactory:', selectedEmployeeFactory);
    console.log('Available users:', users);
    console.log('Available RCCAs:', rccas.length);
    console.log('Available pending RCCAs:', pendingRCCAs.length);
    
    // Get all unique employees who have created RCCAs
    const employeeStats: { [key: string]: { approved: number; rejected: number; pending: number; total: number; factory: string } } = {};
    

    
    // Process main RCCAs (approved, rejected, etc.)
    rccas.forEach(rcca => {
      const employeeId = rcca.createdBy;
      const employeeName = userIdToName(employeeId);
      // Find user by ID first, then by name as fallback
      let user = users.find(u => String(u.id).trim() === String(employeeId).trim());
      if (!user) {
        // Try by name as fallback
        user = users.find(u => u.name.toLowerCase() === employeeName.toLowerCase());
      }
      const employeeFactory = user?.factory || 'DPL 1';
      
      // Debug log for specific employee
      if (employeeName === 'farjad') {
        console.log('Farjad debug:', { employeeId, employeeName, user, employeeFactory });
      }
      
      // Debug log for all RCCAs to see the data structure
      if (rcca.createdBy) {
        console.log(`RCCA createdBy: ${rcca.createdBy}, Employee Name: ${employeeName}, Factory: ${employeeFactory}`);
      }
      
      // Apply factory filter
      if (selectedEmployeeFactory !== 'All' && employeeFactory !== selectedEmployeeFactory) {
        console.log(`Filtering out employee ${employeeName} from factory ${employeeFactory} (selected: ${selectedEmployeeFactory})`);
        return;
      }
      
      if (!employeeStats[employeeName]) {
        employeeStats[employeeName] = { approved: 0, rejected: 0, pending: 0, total: 0, factory: employeeFactory };
      }
      
      employeeStats[employeeName].total++;
      
      switch (rcca.status) {
        case 'Approved':
          employeeStats[employeeName].approved++;
          break;
        case 'Rejected':
          // Check if this rejected RCCA has been resubmitted
          const hasPendingResubmission = pendingRCCAs.some(pending => 
            pending.originalRCCAId === (rcca._id || rcca.id) || 
            pending.notificationNumber === rcca.notificationNumber
          );
          // Only count as rejected if it hasn't been resubmitted
          if (!hasPendingResubmission) {
            employeeStats[employeeName].rejected++;
          }
          break;
        case 'Resubmitted':
          // Don't count resubmitted RCCAs in any category as they're now in pending
          break;
        // Don't count 'Submitted' from main collection as pending - only count from pendingRCCAs
        case 'Draft':
        case 'In Progress':
          employeeStats[employeeName].pending++;
          break;
      }
    });

    // Process pending RCCAs (those still awaiting approval)
    pendingRCCAs.forEach(rcca => {
      const employeeId = rcca.createdBy;
      const employeeName = userIdToName(employeeId);
      // Find user by ID first, then by name as fallback
      let user = users.find(u => String(u.id).trim() === String(employeeId).trim());
      if (!user) {
        // Try by name as fallback
        user = users.find(u => u.name.toLowerCase() === employeeName.toLowerCase());
      }
      const employeeFactory = user?.factory || 'DPL 1';
      
      // Apply factory filter
      if (selectedEmployeeFactory !== 'All' && employeeFactory !== selectedEmployeeFactory) {
        console.log(`Filtering out pending RCCA employee ${employeeName} from factory ${employeeFactory} (selected: ${selectedEmployeeFactory})`);
        return;
      }
      
      if (!employeeStats[employeeName]) {
        employeeStats[employeeName] = { approved: 0, rejected: 0, pending: 0, total: 0, factory: employeeFactory };
      }
      
      // Only count as pending if it's still in submitted status
      if (rcca.status === 'Submitted') {
        employeeStats[employeeName].pending++;
        employeeStats[employeeName].total++;
      }
    });

    // Convert to chart data format
    let employees = Object.keys(employeeStats);
    // Sort employees by total RCCAs (descending)
    employees.sort((a, b) => employeeStats[b].total - employeeStats[a].total);
    // Pagination logic
    let paginatedEmployees = employees;
    let totalPages = 1;
    if (topN !== -1) { // -1 means 'All'
      totalPages = Math.ceil(employees.length / topN);
      const startIdx = (currentEmployeePage - 1) * topN;
      paginatedEmployees = employees.slice(startIdx, startIdx + topN);
    }
    const approvedData = paginatedEmployees.map(emp => employeeStats[emp].approved);
    const rejectedData = paginatedEmployees.map(emp => employeeStats[emp].rejected);
    const pendingData = paginatedEmployees.map(emp => employeeStats[emp].pending);
    const employeeLabels = paginatedEmployees.map(emp => {
      const employeeFactory = employeeStats[emp].factory;
      // Find the user object to get the ID
      const user = users.find(u => u.name === emp);
      const id = user ? user.id : '';
      return id ? `${emp} (${id}, ${employeeFactory})` : `${emp} (${employeeFactory})`;
    });
    return {
      labels: employeeLabels,
      datasets: [
        {
          label: 'Approved',
          data: approvedData,
          backgroundColor: '#10B981',
          borderColor: '#10B981',
          borderWidth: 1,
        },
        {
          label: 'Rejected',
          data: rejectedData,
          backgroundColor: '#EF4444',
          borderColor: '#EF4444',
          borderWidth: 1,
        },
        {
          label: 'Pending',
          data: pendingData,
          backgroundColor: '#F59E0B',
          borderColor: '#F59E0B',
          borderWidth: 1,
        }
      ],
      totalPages,
      totalEmployees: employees.length
    };
  }, [rccas, pendingRCCAs, users, selectedEmployeeFactory, topN, currentEmployeePage]);

  // Drafts count
  function getLocalDrafts() {
    try {
      const draftsJSON = localStorage.getItem('rccaDrafts') || '[]';
      const drafts = JSON.parse(draftsJSON);
      if (!user) return [];
      return drafts.filter((d: any) => {
        // Check if user is creator
        if (d.createdBy === user.id) return true;
        
        // Check if user is a team member (for new permission system)
        if (d.editingPermissions && d.editingPermissions.teamMembers.includes(user.id)) return true;
        
        // Check if user is a team member (for old system)
        if (d.assignedMembers && Array.isArray(d.assignedMembers)) {
          return d.assignedMembers.some((member: any) => {
            const memberId = typeof member === 'string' ? member : member.id;
            return String(memberId).trim() === String(user.id).trim();
          });
        }
        
        return false;
      });
    } catch { return []; }
  }
  let draftCount = 0;
  if (isAdmin) {
    // Count drafts from both rccas and pendingRCCAs
    const rccasDrafts = rccas.filter(r => r.status === 'Draft').length;
    const pendingDrafts = pendingRCCAs.filter(r => r.status === 'Draft').length;
    draftCount = rccasDrafts + pendingDrafts;
  } else {
    // For non-admin users, count their drafts from both sources
    const backendDrafts = rccas.filter(r => r.status === 'Draft' && canUserEditRCCA(r));
    const pendingDrafts = pendingRCCAs.filter(r => r.status === 'Draft' && canUserEditRCCA(r));
    const localDrafts = getLocalDrafts();
    const allDraftsMap = new Map();
    for (const d of [...backendDrafts, ...pendingDrafts, ...localDrafts]) allDraftsMap.set(d.id, d);
    draftCount = allDraftsMap.size;
  }

  // Stat cards - use useMemo to recalculate when rccas or pendingRCCAs change
  const statCards = useMemo(() => {
    // Exclude resubmitted RCCAs from rejected count - they should not be counted as rejected anymore
    const rejectedCount = isAdmin 
      ? rccas.filter(r => {
        // Check if there's a corresponding pending RCCA (which means it was resubmitted)
        const hasPendingResubmission = pendingRCCAs.some(pending => 
          pending.originalRCCAId === (r._id || r.id) || 
          pending.notificationNumber === r.notificationNumber
        );
        return r.status === 'Rejected' && !hasPendingResubmission;
      }).length 
      : rccas.filter(r => {
        // Check if there's a corresponding pending RCCA (which means it was resubmitted)
        const hasPendingResubmission = pendingRCCAs.some(pending => 
          pending.originalRCCAId === (r._id || r.id) || 
          pending.notificationNumber === r.notificationNumber
        );
        return r.status === 'Rejected' && r.createdBy === user?.id && !hasPendingResubmission;
      }).length;
    const pendingCount = pendingRCCAs.length;
    console.log('Stat cards calculation - Rejected count:', rejectedCount, 'Pending count:', pendingCount, 'for user:', user?.id);
    
          return [
        { title: 'Total Approved RCCAs', value: rccas.filter(r => r.status === 'Approved').length, icon: BarChart3, color: 'bg-green-500', textColor: 'text-green-600', bgColor: 'bg-green-50', clickable: true, onClick: () => navigate('/dashboard/total-approved') },
        { title: 'Drafts (In Progress)', value: draftCount, icon: BarChart3, color: 'bg-orange-500', textColor: 'text-orange-600', bgColor: 'bg-orange-50', clickable: true, onClick: () => navigate('/dashboard/drafts') },
        { title: 'Approved', value: isAdmin ? rccas.filter(r => r.status === 'Approved' && r.approvedBy && !['c005', 'c010'].includes(r.createdBy)).length : rccas.filter(r => r.status === 'Approved' && (r.approvedBy === user?.id || r.createdBy === user?.id)).length, icon: CheckCircle, color: 'bg-purple-500', textColor: 'text-purple-600', bgColor: 'bg-purple-50', clickable: true, onClick: () => navigate('/dashboard/approved') },
        { title: 'Pending Approval RCCAs', value: pendingCount, icon: AlertCircle, color: 'bg-yellow-500', textColor: 'text-yellow-700', bgColor: 'bg-yellow-50', clickable: true, onClick: () => navigate('/dashboard/pending-approval') },
        { title: 'Rejected RCCAs', value: rejectedCount, icon: AlertCircle, color: 'bg-red-500', textColor: 'text-red-600', bgColor: 'bg-red-50', clickable: true, onClick: () => navigate('/dashboard/rejected') }
      ];
  }, [rccas, pendingRCCAs, draftCount, isAdmin, user?.id]);

  // Notification helper
  const addNotification = (notif: { type: string; message: string; reason?: string }) => {
    setNotifications(prev => [notif, ...prev]);
    toast(notif.message + (notif.reason ? ` (Reason: ${notif.reason})` : ''));
  };

  // Complaint submission handler
  const handleComplaintSubmit = async () => {
    if (!complaintForm.id.trim() || !complaintForm.name.trim() || !complaintForm.issue.trim()) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/rcca/complaint', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: complaintForm.id,
          userName: complaintForm.name,
          issue: complaintForm.issue,
          timestamp: new Date().toISOString()
        })
      });

      if (response.ok) {
        const result = await response.json();
        toast.success(result.message || 'Complaint submitted successfully!', {
          autoClose: 1000 // Hide after 1 second
        });
        setComplaintForm({ id: user?.id || '', name: user?.name || '', issue: '' });
        setShowComplaintModal(false);
      } else {
        const errorData = await response.json().catch(() => ({}));
        toast.error(errorData.error || 'Failed to submit complaint');
      }
    } catch (error) {
      console.error('Error submitting complaint:', error);
      toast.error('Network error. Please check your connection and try again.');
    }
  };

  // Download handlers
  const handleDownloadSingleExcel = (rcca: any) => {
    try {
      const data = [{
        'RCCA ID': rcca.id || '', 'Title': rcca.title || '', 'Description': rcca.description || '', 'Mention Problem': rcca.mentionProblem || '', 'Department': rcca.department || '', 'Priority': rcca.priority || '', 'Status': rcca.status || '', 'Created By': rcca.createdBy || '', 'Created Date': rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : '', 'Problem Statement': rcca.problemStatement || '', 'Immediate Actions': rcca.immediateActions || '', 'Root Cause Analysis': rcca.rootCauseAnalysis || '', 'Corrective Actions': rcca.correctiveActions || '', 'Preventive Actions': rcca.preventiveActions || '', 'Verification': rcca.verification || '', 'Effectiveness': rcca.effectiveness || '', 'Lessons Learned': rcca.lessons || '', 'Assigned To': rcca.assignedTo || '', 'Due Date': rcca.dueDate || '', 'Completed Date': rcca.completedDate || '', 'Reviewed By': rcca.reviewedBy || '', 'Approved By': rcca.approvedBy || '', 'Cost': rcca.cost || '', 'Impact': rcca.impact || '', 'Risk Level': rcca.riskLevel || '', 'Attachments': rcca.attachments?.join(', ') || ''
      }];
      const ws = XLSX.utils.json_to_sheet(data);
      const colWidths = Object.keys(data[0]).map(key => ({ wch: Math.max(key.length, String(data[0][key as keyof typeof data[0]]).length) + 2 }));
      ws['!cols'] = colWidths;
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'RCCA Report');
      XLSX.writeFile(wb, `RCCA_${rcca.id}_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch { toast.error('Failed to generate Excel file', { autoClose: 1000 }); }
  };
  const handleDownloadSinglePDF = (rcca: any) => {
    try {
      // Helper function to get employee name
      const getEmployeeName = (id: string) => {
        if (!id) return 'N/A';
        return id; // In a real implementation, you'd look up the employee name
      };

      // Helper function to format date
      const formatDate = (date: any) => {
        if (!date) return 'N/A';
        try {
          return new Date(date).toLocaleDateString();
        } catch {
          return date;
        }
      };

      // Create a comprehensive HTML content for PDF that matches the view modal
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>RCCA Report - ${rcca.notificationNumber || rcca.id}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              line-height: 1.4; 
              color: #333;
            }
            .header { 
              background-color: #4169E1; 
              color: white; 
              padding: 20px; 
              text-align: center; 
              margin-bottom: 30px; 
              border-radius: 8px;
            }
            .section { 
              margin-bottom: 25px; 
              background: white;
              border: 1px solid #e5e7eb;
              border-radius: 8px;
              overflow: hidden;
            }
            .section-title { 
              background-color: #4169E1; 
              color: white; 
              padding: 12px 20px; 
              font-weight: bold; 
              font-size: 16px;
            }
            .section-content {
              padding: 20px;
            }
            .field { 
              margin: 12px 0; 
              display: flex;
              align-items: flex-start;
            }
            .field-label { 
              font-weight: bold; 
              min-width: 200px;
              color: #374151;
            }
            .field-value { 
              flex: 1;
              color: #111827;
            }
            .field-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
            }
            .field-grid-3 {
              display: grid;
              grid-template-columns: 1fr 1fr 1fr;
              gap: 20px;
            }
            .text-area {
              background-color: #f9fafb;
              padding: 12px;
              border-radius: 6px;
              border: 1px solid #d1d5db;
              min-height: 80px;
              white-space: pre-wrap;
            }
            .status-badge {
              display: inline-block;
              padding: 4px 12px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: bold;
              text-transform: uppercase;
            }
            .status-approved { background-color: #dcfce7; color: #166534; }
            .status-rejected { background-color: #fee2e2; color: #991b1b; }
            .status-submitted { background-color: #fef3c7; color: #92400e; }
            .status-draft { background-color: #dbeafe; color: #1e40af; }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin: 10px 0; 
            }
            th, td { 
              border: 1px solid #d1d5db; 
              padding: 12px; 
              text-align: left; 
            }
            th { 
              background-color: #4169E1; 
              color: white; 
              font-weight: bold;
            }
            .incident-description {
              background-color: #fef3c7;
              border: 2px solid #f59e0b;
              padding: 15px;
              border-radius: 6px;
              margin: 20px 0;
            }
            .team-member {
              margin: 4px 0;
              padding: 4px 0;
            }
            .failure-mode {
              margin: 15px 0;
              padding: 15px;
              background-color: #f9fafb;
              border-radius: 6px;
              border-left: 4px solid #4169E1;
            }
            .why-item {
              margin: 8px 0;
              padding-left: 20px;
            }
            .action-item {
              margin: 10px 0;
              padding: 10px;
              background-color: #f0f9ff;
              border-radius: 6px;
              border-left: 4px solid #0ea5e9;
            }
            .footer {
              margin-top: 40px;
              text-align: center;
              color: #6b7280;
              font-size: 12px;
              border-top: 1px solid #e5e7eb;
              padding-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin: 0; font-size: 32px; font-weight: 700; letter-spacing: 1px;">RCCA FORM</h1>
            <div style="margin-top: 15px; font-size: 18px; line-height: 1.6;">
              <div style="margin-bottom: 8px;">
                <span style="font-weight: 600; color: #f3f4f6;">Notification Number:</span> 
                <span style="font-weight: 500; margin-left: 8px;">${rcca.notificationNumber || 'N/A'}</span>
              </div>
              <div style="margin-bottom: 8px;">
                <span style="font-weight: 600; color: #f3f4f6;">Created:</span> 
                <span style="font-weight: 500; margin-left: 8px;">${formatDate(rcca.createdAt)}</span>
              </div>
              <div>
                <span style="font-weight: 600; color: #f3f4f6;">Status:</span> 
                <span class="status-badge status-${rcca.status?.toLowerCase() || 'draft'}" style="margin-left: 8px;">
                  ${rcca.status || 'Draft'}
                </span>
              </div>
            </div>
          </div>

          <!-- Incident Description -->
          <div class="incident-description">
            <h3 style="margin: 0 0 10px 0; color: #92400e; font-size: 18px;">INCIDENT DESCRIPTION</h3>
            <div style="font-size: 14px; line-height: 1.5;">
              ${rcca.mentionProblem || rcca.problemDescription || 'No problem statement provided'}
            </div>
          </div>

          <!-- Basic Information -->
          <div class="section">
            <div class="section-title">Basic Information</div>
            <div class="section-content">
              <div class="field">
                <div class="field-label">Problem Statement:</div>
                <div class="field-value text-area">${rcca.mentionProblem || rcca.problemDescription || 'Not specified'}</div>
              </div>
              <div class="field-grid">
                <div class="field">
                  <div class="field-label">Notification Number:</div>
                  <div class="field-value">${rcca.notificationNumber || 'N/A'}</div>
                </div>
                <div class="field">
                  <div class="field-label">SAP Equipment:</div>
                  <div class="field-value">${rcca.sapEquipment || 'N/A'}</div>
                </div>
              </div>
              <div class="field-grid">
                <div class="field">
                  <div class="field-label">Customer Name:</div>
                  <div class="field-value">${rcca.customerName || 'N/A'}</div>
                </div>
                <div class="field">
                  <div class="field-label">Error Category:</div>
                  <div class="field-value">${rcca.errorCategory || 'N/A'}</div>
                </div>
              </div>
              <div class="field-grid">
                <div class="field">
                  <div class="field-label">Department:</div>
                  <div class="field-value">${rcca.department || 'N/A'}</div>
                </div>
                <div class="field">
                  <div class="field-label">Where Happened:</div>
                  <div class="field-value">${rcca.whereHappened || 'N/A'}</div>
                </div>
              </div>
              <div class="field-grid-3">
                <div class="field">
                  <div class="field-label">Problem Date:</div>
                  <div class="field-value">${rcca.problemNoticedDate || 'N/A'}</div>
                </div>
                <div class="field">
                  <div class="field-label">Problem Time:</div>
                  <div class="field-value">${rcca.problemNoticedTime || 'N/A'}</div>
                </div>
                <div class="field">
                  <div class="field-label">Shift:</div>
                  <div class="field-value">${rcca.problemNoticedShift || 'N/A'}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Team Information -->
          <div class="section">
            <div class="section-title">Team Information</div>
            <div class="section-content">
              <div class="field">
                <div class="field-label">RCCA Champion:</div>
                <div class="field-value">${getEmployeeName(rcca.rccaChampion)}</div>
              </div>
              <div class="field">
                <div class="field-label">Champion Department:</div>
                <div class="field-value">${rcca.championDepartment || 'N/A'}</div>
              </div>
              <div class="field">
                <div class="field-label">Assigned Team Members:</div>
                <div class="field-value">
                  ${rcca.assignedMembers && rcca.assignedMembers.length > 0 ? 
                    rcca.assignedMembers.map((member: any) => 
                      `<div class="team-member">• ${member.name || member.id} ${member.department ? `(${member.department})` : ''}</div>`
                    ).join('') : 
                    '<div style="color: #6b7280; font-style: italic;">No team members assigned</div>'
                  }
                </div>
              </div>
              <div class="field">
                <div class="field-label">Created By:</div>
                <div class="field-value">${rcca.createdBy || 'N/A'}</div>
              </div>
            </div>
          </div>

          <!-- Problem Details -->
          <div class="section">
            <div class="section-title">Problem Details</div>
            <div class="section-content">
              <div class="field">
                <div class="field-label">Problem Description:</div>
                <div class="field-value text-area">${rcca.problemDescription || rcca.mentionProblem || 'No description provided'}</div>
              </div>
              <div class="field-grid">
                <div class="field">
                  <div class="field-label">Number of Lots:</div>
                  <div class="field-value">${rcca.numberOfLots || 'N/A'}</div>
                </div>
                <div class="field">
                  <div class="field-label">Total Quantity:</div>
                  <div class="field-value">${rcca.totalQuantity || 'N/A'}</div>
                </div>
              </div>
              <div class="field">
                <div class="field-label">Pieces Affected:</div>
                <div class="field-value">${rcca.piecesAffected || 'N/A'}</div>
              </div>
              ${rcca.videoLink ? `
                <div class="field">
                  <div class="field-label">Video Link:</div>
                  <div class="field-value" style="color: #2563eb;">${rcca.videoLink}</div>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Immediate Actions -->
          <div class="section">
            <div class="section-title">Immediate Actions</div>
            <div class="section-content">
              <div class="field">
                <div class="field-label">Immediate Corrective Actions:</div>
                <div class="field-value text-area">${rcca.immediateActions || 'No immediate actions specified'}</div>
              </div>
              ${rcca.customerSorting || rcca.customerRework || rcca.customerReplacement ? `
                <div class="field">
                  <div class="field-label">Customer Actions:</div>
                  <div class="field-value">
                    ${rcca.customerSorting ? `<div><strong>Sorting:</strong> ${rcca.customerSorting}</div>` : ''}
                    ${rcca.customerRework ? `<div><strong>Rework:</strong> ${rcca.customerRework}</div>` : ''}
                    ${rcca.customerReplacement ? `<div><strong>Replacement:</strong> ${rcca.customerReplacement}</div>` : ''}
                  </div>
                </div>
              ` : ''}
              ${rcca.manufacturerSorting || rcca.manufacturerRework || rcca.manufacturerReplacement ? `
                <div class="field">
                  <div class="field-label">Manufacturer Actions:</div>
                  <div class="field-value">
                    ${rcca.manufacturerSorting ? `<div><strong>Sorting:</strong> ${rcca.manufacturerSorting}</div>` : ''}
                    ${rcca.manufacturerRework ? `<div><strong>Rework:</strong> ${rcca.manufacturerRework}</div>` : ''}
                    ${rcca.manufacturerReplacement ? `<div><strong>Replacement:</strong> ${rcca.manufacturerReplacement}</div>` : ''}
                  </div>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Root Cause Analysis -->
          <div class="section">
            <div class="section-title">Root Cause Analysis</div>
            <div class="section-content">
              <div class="field">
                <div class="field-label">Root Cause Analysis:</div>
                <div class="field-value text-area">
                  ${rcca.rootCauseAnalysis && rcca.rootCauseAnalysis.failureModes && rcca.rootCauseAnalysis.failureModes.length > 0 ? 
                    rcca.rootCauseAnalysis.failureModes.map((fm: any, index: number) => `
                      <div class="failure-mode">
                        <strong>Failure Mode ${index + 1}:</strong> ${fm.failureMode || 'N/A'}
                        ${fm.whys && fm.whys.length > 0 ? 
                          fm.whys.map((why: string, whyIndex: number) => `
                            <div class="why-item"><strong>Why ${whyIndex + 1}:</strong> ${why}</div>
                          `).join('') : ''
                        }
                        ${fm.howAvoided ? `<div class="why-item"><strong>How could this be avoided:</strong> ${fm.howAvoided}</div>` : ''}
                      </div>
                    `).join('') : 'No failure modes documented'
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Causes & Effects Analysis -->
          ${rcca.causeEffectDetails ? `
            <div class="section">
              <div class="section-title">Causes & Effects Analysis </div>
              <div class="section-content">
                ${Object.entries(rcca.causeEffectDetails).map(([category, items]: [string, any]) => {
                  if (!items || items.length === 0) return '';
                  return `
                    <div style="margin-bottom: 20px;">
                      <h4 style="color: #4169E1; margin-bottom: 10px;">${category}:</h4>
                      ${items.map((item: any, index: number) => `
                        <div class="action-item">
                          <div><strong>Potential Reason ${index + 1}:</strong> ${item.reason || 'N/A'}</div>
                          <div><strong>Cause:</strong> ${item.isCause === true ? 'Yes' : item.isCause === false ? 'No' : 'Not Determined'}</div>
                          ${item.isCause === true && item.responsibility ? `<div><strong>Responsibility:</strong> ${item.responsibility}</div>` : ''}
                          ${item.isCause === true && item.impact ? `<div><strong>Impact Detail:</strong> ${item.impact}</div>` : ''}
                        </div>
                      `).join('')}
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Required at Customer -->
          ${rcca.customerSorting || rcca.customerRework || rcca.customerReplacement ? `
            <div class="section">
              <div class="section-title">Required at Customer</div>
              <div class="section-content">
                ${rcca.customerSorting ? `<div class="field"><div class="field-label">Sorting:</div><div class="field-value">${rcca.customerSorting}</div></div>` : ''}
                ${rcca.customerRework ? `<div class="field"><div class="field-label">Rework:</div><div class="field-value">${rcca.customerRework}</div></div>` : ''}
                ${rcca.customerReplacement ? `<div class="field"><div class="field-label">Replacement:</div><div class="field-value">${rcca.customerReplacement}</div></div>` : ''}
              </div>
            </div>
          ` : ''}

          <!-- Required at Manufacturer -->
          ${rcca.manufacturerSorting || rcca.manufacturerRework || rcca.manufacturerReplacement ? `
            <div class="section">
              <div class="section-title">Required at Manufacturer</div>
              <div class="section-content">
                ${rcca.manufacturerSorting ? `<div class="field"><div class="field-label">Sorting:</div><div class="field-value">${rcca.manufacturerSorting}</div></div>` : ''}
                ${rcca.manufacturerRework ? `<div class="field"><div class="field-label">Rework:</div><div class="field-value">${rcca.manufacturerRework}</div></div>` : ''}
                ${rcca.manufacturerReplacement ? `<div class="field"><div class="field-label">Replacement:</div><div class="field-value">${rcca.manufacturerReplacement}</div></div>` : ''}
              </div>
            </div>
          ` : ''}

          <!-- Required on Parts in Transit -->
          ${rcca.inTransitPreDelivery || rcca.inTransitSorting || rcca.inTransitRework || (rcca.inTransitActions && rcca.inTransitActions.length > 0) ? `
            <div class="section">
              <div class="section-title">Required on Parts in Transit</div>
              <div class="section-content">
                ${rcca.inTransitPreDelivery ? `<div class="field"><div class="field-label">Pre-Delivery:</div><div class="field-value">${rcca.inTransitPreDelivery}</div></div>` : ''}
                ${rcca.inTransitSorting ? `<div class="field"><div class="field-label">Sorting:</div><div class="field-value">${rcca.inTransitSorting}</div></div>` : ''}
                ${rcca.inTransitRework ? `<div class="field"><div class="field-label">Rework:</div><div class="field-value">${rcca.inTransitRework}</div></div>` : ''}
                ${rcca.inTransitActions && rcca.inTransitActions.length > 0 ? 
                  rcca.inTransitActions.map((action: any, index: number) => `
                    <div class="action-item">
                      <div><strong>Action ${index + 1}:</strong> ${action.action || 'N/A'}</div>
                      ${action.implementedBy ? `<div><strong>Implemented By:</strong> ${action.implementedBy}</div>` : ''}
                      ${action.verifiedBy ? `<div><strong>Verified By:</strong> ${action.verifiedBy}</div>` : ''}
                    </div>
                  `).join('') : ''
                }
                ${rcca.inTransitImplementedBy ? `<div class="field"><div class="field-label">Implemented By:</div><div class="field-value">${rcca.inTransitImplementedBy}</div></div>` : ''}
                ${rcca.inTransitVerifiedBy ? `<div class="field"><div class="field-label">Verified By:</div><div class="field-value">${rcca.inTransitVerifiedBy}</div></div>` : ''}
              </div>
            </div>
          ` : ''}

          <!-- Actions Required for Permanent Solution -->
          ${rcca.permanentActions && rcca.permanentActions.length > 0 ? `
            <div class="section">
              <div class="section-title">Actions Required for Permanent Solution</div>
              <div class="section-content">
                ${rcca.permanentActions.map((action: any, index: number) => `
                  <div class="action-item">
                    <div><strong>Action ${index + 1}:</strong></div>
                    ${action.actionsToImplement ? `<div><strong>Actions to Implement:</strong> ${action.actionsToImplement}</div>` : ''}
                    ${action.dateImplemented ? `<div><strong>Date Implemented:</strong> ${action.dateImplemented}</div>` : ''}
                    ${action.championName ? `<div><strong>Champion:</strong> ${action.championName}</div>` : ''}
                    ${action.verifiedBy ? `<div><strong>Verified By:</strong> ${action.verifiedBy}</div>` : ''}
                    ${action.verificationMethod ? `<div><strong>Verification Method:</strong> ${action.verificationMethod}</div>` : ''}
                    ${action.relatedFailureModes && action.relatedFailureModes.length > 0 ? `<div><strong>Related Failure Modes:</strong> ${action.relatedFailureModes.join(', ')}</div>` : ''}
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Corrective Actions -->
          <div class="section">
            <div class="section-title">Corrective Actions</div>
            <div class="section-content">
              <div class="field">
                <div class="field-label">Corrective Actions:</div>
                <div class="field-value text-area">${rcca.correctiveActions || 'No corrective actions documented'}</div>
              </div>
            </div>
          </div>

          <!-- Preventive Actions -->
          <div class="section">
            <div class="section-title">Preventive Actions</div>
            <div class="section-content">
              <div class="field">
                <div class="field-label">Preventive Actions:</div>
                <div class="field-value text-area">${rcca.preventiveActions || 'No preventive actions documented'}</div>
              </div>
            </div>
          </div>

          <!-- Verification -->
          <div class="section">
            <div class="section-title">Verification</div>
            <div class="section-content">
              <div class="field">
                <div class="field-label">Verification:</div>
                <div class="field-value text-area">${rcca.verification || 'No verification documented'}</div>
              </div>
            </div>
          </div>

          <!-- Management Approvals -->
          <div class="section">
            <div class="section-title">Management Approvals</div>
            <div class="section-content">
              <div class="field-grid">
                <div class="field">
                  <div class="field-label">Manager QA:</div>
                  <div class="field-value">${getEmployeeName(rcca.managerQA)}</div>
                </div>
                <div class="field">
                  <div class="field-label">Head Production:</div>
                  <div class="field-value">${getEmployeeName(rcca.headProduction)}</div>
                </div>
              </div>
              <div class="field">
                <div class="field-label">Head Quality:</div>
                <div class="field-value">${getEmployeeName(rcca.headQuality)}</div>
              </div>
            </div>
          </div>



          <div class="footer">
            Generated on ${new Date().toLocaleString()}
          </div>
        </body>
        </html>
      `;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.onload = () => { setTimeout(() => { printWindow.print(); }, 500); };
      }
    } catch { toast.error('Failed to generate PDF', { autoClose: 1000 }); }
  };

  const handleDeleteDraft = async (rcca: any) => {
    if (window.confirm(`Are you sure you want to delete the draft "${rcca.notificationNumber || rcca.id}"? This action cannot be undone.`)) {
      try {
        // If it's a local draft, remove from localStorage
        if (!rcca._id) {
          const draftsJSON = localStorage.getItem('rccaDrafts') || '[]';
          const drafts = JSON.parse(draftsJSON);
          const updatedDrafts = drafts.filter((d: any) => d.id !== rcca.id);
          localStorage.setItem('rccaDrafts', JSON.stringify(updatedDrafts));
          addNotification({ type: 'success', message: 'Draft deleted successfully.' });
          // Refresh the dashboard data
          await refreshDashboardData();
        } else {
          // If it's a server draft, you might want to call an API to delete it
          // For now, we'll just show a message
          addNotification({ type: 'info', message: 'Server drafts cannot be deleted from this interface. Please contact an administrator.' });
        }
      } catch (error) {
        addNotification({ type: 'error', message: 'Failed to delete draft.' });
      }
    }
  };

  const handleDeleteRCCA = async (rcca: any, type: string = 'RCCA') => {
    const itemName = rcca.notificationNumber || rcca.id;
    if (window.confirm(`Are you sure you want to delete this ${type.toLowerCase()} "${itemName}"? This action cannot be undone.`)) {
      try {
        // For now, we'll show a message that deletion is not available for server RCCAs
        addNotification({ type: 'info', message: `${type} deletion is not available in this interface. Please contact an administrator.` });
      } catch (error) {
        addNotification({ type: 'error', message: `Failed to delete ${type.toLowerCase()}.` });
      }
    }
  };

  // Helper to check for unread notifications
  const hasUnreadNotifications = notifications.some((n: any) => !n.read);

  // When notifications modal is opened, mark all as read
  useEffect(() => {
    if (showNotifications && hasUnreadNotifications) {
      notifications.filter((n: any) => !n.read).forEach((notif: any) => {
        if (notif._id) {
          markNotificationRead(notif._id).then(() => {
            setNotifications((prev: any[]) => prev.map(n => 
              n._id === notif._id ? { ...n, read: true } : n
            ));
          });
        }
      });
    }
  }, [showNotifications]);

  const [pieModalVisible, setPieModalVisible] = useState(false);
  const [trendModalVisible, setTrendModalVisible] = useState(false);

  // UI rendering
  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading dashboard...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;

  // Add at the top with other useState hooks
  // const [pieModalVisible, setPieModalVisible] = useState(false);
  // const [trendModalVisible, setTrendModalVisible] = useState(false);

  // Update open/close handlers for pie modal
  const openPieModal = () => {
    setShowPieModal(true);
    setTimeout(() => setPieModalVisible(true), 10);
  };
  const closePieModal = () => {
    setPieModalVisible(false);
    setTimeout(() => setShowPieModal(false), 300);
  };

  // Update open/close handlers for trend modal
  const openTrendModal = () => {
    setShowTrendModal(true);
    setTimeout(() => setTrendModalVisible(true), 10);
  };
  const closeTrendModal = () => {
    setTrendModalVisible(false);
    setTimeout(() => setShowTrendModal(false), 300);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <button onClick={() => setShowHamburgerMenu(!showHamburgerMenu)} className="mr-4 p-2 rounded-lg hover:bg-gray-100 relative" aria-label="Toggle menu">
                <Menu className={`w-6 h-6 ${hasUnreadNotifications && !isAdmin ? 'text-red-600' : 'text-gray-700'}`} />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">RCCA Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              {user && <span className="text-gray-700">Welcome, {user.name}</span>}
              {isAdmin && (
                <button onClick={() => setShowTeamManagement(true)} className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-green-600 transition-colors" title="Manage RCCA Teams">
                  <Users2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Teams</span>
                </button>
              )}
              <button onClick={() => setShowRuleBook(true)} className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-blue-600 transition-colors" title="View RCCA Rules">
                <Book className="w-4 h-4" />
                <span className="hidden sm:inline">Rules</span>
              </button>
              <button onClick={() => setShowNotifications(true)} className="relative p-2 text-gray-700 hover:text-red-600">
                <Bell className={`w-5 h-5 ${hasUnreadNotifications && !isAdmin ? 'text-red-600' : 'text-gray-700'}`} />
                {hasUnreadNotifications && !isAdmin && <span className="absolute -top-1 -right-1 block w-3 h-3 bg-red-600 rounded-full"></span>}
              </button>
              <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:text-red-600"><X className="w-4 h-4" />Logout</button>
            </div>
          </div>
        </div>
      </header>
      
      {/* Hamburger Menu */}
      {showHamburgerMenu && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setShowHamburgerMenu(false)}>
          <div className="absolute top-16 left-4 bg-white rounded-lg shadow-lg border border-gray-200 min-w-48 max-w-64 z-50 max-h-[calc(100vh-8rem)] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="py-2">
              <button onClick={() => { onNewRCCA(); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><Plus className="w-4 h-4 mr-3 flex-shrink-0" />Create New RCCA</button>
              <button onClick={() => { onViewRCCAs(); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><Search className="w-4 h-4 mr-3 flex-shrink-0" />View & Filter RCCAs</button>
              <div className="border-t border-gray-200 my-2"></div>
              <button onClick={() => { navigate('/dashboard/total-approved'); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><BarChart3 className="w-4 h-4 mr-3 flex-shrink-0" />Total Approved RCCAs</button>
              <button onClick={() => { navigate('/dashboard/pending-approval'); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><AlertCircle className="w-4 h-4 mr-3 flex-shrink-0" />Pending Approval RCCAs</button>
              <button onClick={() => { navigate('/dashboard/approved'); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><CheckCircle className="w-4 h-4 mr-3 flex-shrink-0" />Approved RCCAs</button>
              <button onClick={() => { navigate('/dashboard/drafts'); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><BarChart3 className="w-4 h-4 mr-3 flex-shrink-0" />Drafts (In Progress)</button>
              <button onClick={() => { navigate('/dashboard/rejected'); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><AlertCircle className="w-4 h-4 mr-3 flex-shrink-0" />Rejected RCCAs</button>
              <div className="border-t border-gray-200 my-2"></div>
              <button onClick={() => { setShowRuleBook(true); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><Book className="w-4 h-4 mr-3 flex-shrink-0" />RCCA Rules</button>
              <button onClick={() => { setShowComplaintModal(true); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><AlertCircle className="w-4 h-4 mr-3 flex-shrink-0" />Lodge Complaint/Feedback</button>
              <button onClick={() => { onShowChatbot(); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><MessageCircle className="w-4 h-4 mr-3 flex-shrink-0" />AI Chatbot Assistant</button>
              {isAdmin && (
                <>
                  <div className="border-t border-gray-200 my-2"></div>
                  <button onClick={() => { setShowExcelUpload(true); setShowHamburgerMenu(false); }} className="w-full px-4 py-3 text-left text-gray-700 hover:bg-gray-100 flex items-center text-sm"><Upload className="w-4 h-4 mr-3 flex-shrink-0" />Upload User Data</button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Stat Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {successMessage && <div className="bg-green-100 text-green-800 px-4 py-2 text-center font-semibold mb-4 rounded-lg">{successMessage}</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {statCards.map((stat, idx) => (
            <div key={idx} className={`${stat.bgColor} rounded-xl p-6 border border-gray-200 hover:shadow-lg${stat.clickable ? ' cursor-pointer' : ''}`} onClick={stat.clickable ? stat.onClick : undefined}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                  <p className={`text-3xl font-bold ${stat.textColor}`}>{stat.value}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}><stat.icon className="w-6 h-6 text-white" /></div>
              </div>
            </div>
          ))}
        </div>

        {/* Pie Chart and Trend Chart Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Bar Chart (Department) */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg relative" style={{ minHeight: 450, height: 450 }} onClick={openPieModal}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">RCCAs by Department</h3>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">Filter:</label>
                <select
                  value={selectedPieFactory}
                  onChange={e => setSelectedPieFactory(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                  onClick={e => e.stopPropagation()} // Prevent modal open when clicking filter
                >
                  <option value="All">All Factories</option>
                  <option value="DPL 1">DPL 1</option>
                  <option value="DPL 2">DPL 2</option>
                  <option value="URIL">URIL</option>
                </select>
                <BarChart3 className="w-5 h-5 text-gray-400" />
              </div>
            </div>
            <div style={{ minHeight: 365, height: 365 }}>
              {currentDepartmentChartData ? (
                <Bar 
                  data={currentDepartmentChartData} 
                  options={{ ...departmentChartOptions, maintainAspectRatio: false }}
                  plugins={[ChartDataLabels]}
                />
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Department Data Available</h3>
                  <p className="text-gray-500">
                    {selectedPieFactory === 'All' 
                      ? 'No RCCAs with department information found across all factories.' 
                      : `No RCCAs with department information found for ${selectedPieFactory}.`}
                  </p>
                  <p className="text-sm text-gray-400 mt-2">RCCAs without department information are excluded from this chart.</p>
                </div>
              )}
            </div>
          </div>
          {/* Trend Chart (Horizontal Bar) */}
          <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg relative">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  <select
                    value={trendPeriod}
                    onChange={e => {
                      const period = e.target.value as 'Custom' | 'All Time';
                      setTrendPeriod(period);
                      if (period === 'Custom') {
                        // Default custom range: last 7 days
                        const to = new Date();
                        const from = new Date();
                        from.setDate(to.getDate() - 6);
                        from.setHours(0, 0, 0, 0);
                        to.setHours(23, 59, 59, 999);
                        setTrendCustomRange({ from, to });
                      } else {
                        // All Time - no custom range needed
                        setTrendCustomRange(null);
                      }
                    }}
                    className="text-lg font-semibold text-gray-900 bg-transparent border-none focus:ring-0 focus:outline-none cursor-pointer"
                    onClick={e => e.stopPropagation()}
                  >
                    <option value="Custom">Custom Range</option>
                    <option value="All Time">All Time</option>
                  </select>
                                      <span className="text-lg font-semibold text-gray-900">RCCA Trend</span>
                </h3>
                <Tooltip content="This line graph shows which factory has produced how many RCCAs.">
                                  <span className="ml-1 cursor-pointer inline-block align-middle text-white hover:text-gray-200 transition-colors" style={{ verticalAlign: 'middle' }}>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                  </svg>
                </span>
                </Tooltip>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="p-2 rounded-full hover:bg-gray-100"
                  style={{ zIndex: 10 }}
                  onClick={e => { e.stopPropagation(); openTrendModal(); }}   //This function is what expands the chart
                  title="Expand to Fullscreen"
                >
                  <TrendingUp className="w-5 h-5 text-gray-500" />
                </button>
              </div>
            </div>
            <div style={{ minHeight: 350, height: 350 }}>
              {/* Filter controls above the chart */}
              <div className="mb-4 flex flex-col sm:flex-row sm:items-end gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Factory Filter</label>
                  <select
                    value={selectedTrendFactory}
                    onChange={e => setSelectedTrendFactory(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    style={{ maxWidth: 200 }}
                  >
                    <option value="All">All</option>
                    {factoryOptions.map(fac => (
                      <option key={fac} value={fac}>{fac}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {trendPeriod === 'Custom' ? 'Date Range' : 'All Time'}
                  </label>
                  {trendPeriod === 'Custom' ? (
                    <div className="flex gap-2">
                      <input
                        type="date"
                        value={trendCustomRange ? trendCustomRange.from.toISOString().slice(0, 10) : ''}
                        onChange={e => {
                          if (!trendCustomRange) return;
                          const from = new Date(e.target.value);
                          from.setHours(0, 0, 0, 0);
                          setTrendCustomRange({ ...trendCustomRange, from });
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        style={{ maxWidth: 120 }}
                      />
                      <span className="self-center">to</span>
                      <input
                        type="date"
                        value={trendCustomRange ? trendCustomRange.to.toISOString().slice(0, 10) : ''}
                        onChange={e => {
                          if (!trendCustomRange) return;
                          const to = new Date(e.target.value);
                          to.setHours(23, 59, 59, 999);
                          setTrendCustomRange({ ...trendCustomRange, to });
                        }}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        style={{ maxWidth: 120 }}
                      />
                    </div>
                  ) : (
                    <div className="px-3 py-2 text-gray-500 bg-gray-100 rounded-lg">
                      Showing all trends from beginning
                    </div>
                  )}
                </div>
              </div>
              {/* Chart area, only this is clickable for fullscreen */}
              <div style={{ cursor: 'pointer', height: 240 }} onClick={openTrendModal}>
                <Bar data={chartData} options={chartOptions} plugins={[ChartDataLabels]} />
              </div>
            </div>
          </div>
        </div>

        {/* Employee RCCA Statistics - Grouped Bar Chart */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Employee RCCA Statistics</h3>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">Filter by Factory:</label>
                <select
                  value={selectedEmployeeFactory}
                  onChange={e => { setSelectedEmployeeFactory(e.target.value); setCurrentEmployeePage(1); }}
                  className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                >
                  <option value="All">All Factories</option>
                  <option value="DPL 1">DPL 1</option>
                  <option value="DPL 2">DPL 2</option>
                  <option value="URIL">URIL</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">Show:</label>
                <select
                  value={topN}
                  onChange={e => { setTopN(Number(e.target.value)); setCurrentEmployeePage(1); }}
                  className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                >
                  <option value={10}>Top 10</option>
                  <option value={20}>Top 20</option>
                  <option value={50}>Top 50</option>
                  <option value={-1}>All</option>
                </select>
              </div>
              {/* Pagination controls */}
              {topN !== -1 && employeeRCCAChartData.totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentEmployeePage(p => Math.max(1, p - 1))}
                    disabled={currentEmployeePage === 1}
                    className="px-2 py-1 rounded bg-gray-200 text-gray-700 disabled:opacity-50"
                  >
                    Prev
                  </button>
                  <span className="text-xs text-gray-500">
                    Page {currentEmployeePage} of {employeeRCCAChartData.totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentEmployeePage(p => Math.min(employeeRCCAChartData.totalPages, p + 1))}
                    disabled={currentEmployeePage === employeeRCCAChartData.totalPages}
                    className="px-2 py-1 rounded bg-gray-200 text-gray-700 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          </div>
          <div style={{ minHeight: 300 }}>
            <Bar 
              data={employeeRCCAChartData} 
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { 
                    position: 'top' as const,
                    labels: {
                      usePointStyle: true,
                      padding: 20,
                      font: { size: 12, weight: 'bold' as const }
                    }
                  },
                  title: { display: false },
                  tooltip: {
                    backgroundColor: 'rgba(75, 85, 99, 0.95)',
                    titleColor: '#ffffff',
                    bodyColor: '#ffffff',
                    borderColor: '#ffffff',
                    borderWidth: 1,
                    cornerRadius: 8,
                    displayColors: true,
                    callbacks: {
                      title: (context: any) => {
                        const employeeName = context[0].label.split(' (')[0];
                        const factory = context[0].label.match(/\((.*?)\)/)?.[1] || 'DPL 1';
                        return `${employeeName} - ${factory}`;
                      },
                      label: (context: any) => {
                        const label = context.dataset.label || '';
                        const value = context.parsed.y;
                        return `${label}: ${value}`;
                      }
                    }
                  },
                  datalabels: {
                    display: true,
                    anchor: 'end',
                    align: 'top',
                    offset: 5,
                    color: '#374151',
                    font: {
                      weight: 'bold' as const,
                      size: 11
                    },
                    formatter: (value: any) => {
                      return value > 0 ? value : '';
                    }
                  } as any
                },
                scales: {
                  x: {
                    stacked: false,
                    ticks: {
                      maxRotation: 45,
                      minRotation: 0,
                      font: {
                        weight: 'bold' as const
                      }
                    }
                  },
                  y: {
                    stacked: false,
                    beginAtZero: true,
                    ticks: { 
                      stepSize: 1,
                      font: {
                        weight: 'bold' as const
                      }
                    }
                  }
                }
              }} 
              plugins={[ChartDataLabels]}
            />
          </div>
        </div>

        {/* Pareto Chart for Error Categories */}
        <div className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900"> Error Categories</h3>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">Filter by Factory:</label>
                <select
                  value={selectedParetoFactory}
                  onChange={e => setSelectedParetoFactory(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                >
                  <option value="All">All Factories</option>
                  <option value="DPL 1">DPL 1</option>
                  <option value="DPL 2">DPL 2</option>
                  <option value="URIL">URIL</option>
                </select>
              </div>
            </div>
            <div style={{ minHeight: 300 }}>
              {paretoData.labels.length > 0 ? (
              <Bar data={paretoData as any} options={paretoOptions} plugins={[ChartDataLabels]} />
              ) : (
                <div className="text-gray-400 text-center py-12">No data for selected factory.</div>
              )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <button onClick={() => {
            const event = new CustomEvent('navigate', { detail: '/rcca-form' });
            window.dispatchEvent(event);
          }} className="flex items-center justify-center gap-3 bg-red-600 text-white px-8 py-4 rounded-xl font-semibold hover:bg-red-700 shadow-lg"><Plus className="w-5 h-5" />Create New RCCA</button>
          <button onClick={() => {
            const event = new CustomEvent('navigate', { detail: '/rcca-list' });
            window.dispatchEvent(event);
          }} className="flex items-center justify-center gap-3 bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 border border-gray-200 shadow-lg"><Search className="w-5 h-5" />View & Filter RCCAs</button>
        </div>
      </div>

      {/* Excel Upload Modal (Admin) */}
      {isAdmin && showExcelUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-lg w-full mx-4 shadow-lg relative">
            <button onClick={() => setShowExcelUpload(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl font-bold" aria-label="Close">×</button>
            <ExcelUpload isAdmin={isAdmin} onUsersUploaded={() => {}} onClose={() => setShowExcelUpload(false)} />
          </div>
        </div>
      )}

              {/* Pending Approval RCCAs Section */}
        {showPendingApprovalSection && (
          <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex justify-between items-center mb-8 rounded-xl px-6 py-5" style={{ background: 'linear-gradient(90deg, #fefce8 0%, #fde68a 100%)' }}>
                <div className="flex items-center">
                  <button onClick={() => navigate('/dashboard')} className="mr-4 p-2 rounded-lg hover:bg-yellow-100"><X className="w-6 h-6 text-yellow-700" /></button>
                  <h1 className="text-3xl font-bold text-yellow-900">Pending Approval RCCAs</h1>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-yellow-800 font-medium">{isAdmin ? 'All pending approval RCCAs in the system' : ''}</div>
                  <button
                    onClick={() => {
                      setChartType('pending-approval');
                      setShowCharts(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                  >
                    <BarChart className="w-4 h-4" />
                    View Charts
                  </button>
                </div>
              </div>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notification #</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pendingRCCAs.map((rcca) => (
                      <tr key={rcca._id || rcca.id}>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.notificationNumber}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.sapEquipment}</td>
                        <td className="px-3 py-3 text-sm text-gray-900 max-w-xs truncate" title={rcca.problemStatement || rcca.mentionProblem || rcca.description}>{rcca.problemStatement || rcca.mentionProblem || rcca.description}</td>
                        <td className="px-3 py-3 whitespace-nowrap"><span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">Submitted</span></td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : 'N/A'}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{userIdToNameWithFactory(rcca.createdBy)}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm font-medium space-x-1">
                          <button onClick={() => setViewingRCCA(rcca)} title="View" className="inline-flex items-center p-1 text-blue-600 hover:bg-blue-100 rounded"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => handleDownloadSinglePDF(rcca)} title="Download PDF" className="inline-flex items-center p-1 text-gray-700 hover:bg-gray-200 rounded"><FileText className="w-4 h-4" /></button>
                          <button onClick={() => handleDownloadSingleExcel(rcca)} title="Download Excel" className="inline-flex items-center p-1 text-green-600 hover:bg-green-100 rounded"><Download className="w-4 h-4" /></button>
                          {isAdmin && (<>
                            <button
                              onClick={async () => {
                                try {
                                  const result = await approveRCCA(rcca._id || rcca.id, user?.id);
                                  if (result.error) {
                                    addNotification({ type: 'error', message: `Failed to approve RCCA: ${result.error}` });
                                  } else {
                                    addNotification({ type: 'success', message: `RCCA ${rcca.notificationNumber || rcca.id} approved.` });
                                    setSuccessMessage('RCCA has been approved');
                                    setTimeout(() => setSuccessMessage(null), 2000);
                                    // Remove from pendingRCCAs immediately and refresh the list
                                    setPendingRCCAs(prev => prev.filter(item => (item._id || item.id) !== (rcca._id || rcca.id)));
                                    // Refresh all dashboard data including stats to update Total RCCAs count
                                    await refreshDashboardData();
                                  }
                                } catch (error) {
                                  console.error('Error approving RCCA:', error);
                                  addNotification({ type: 'error', message: 'Failed to approve RCCA. Please try again.' });
                                }
                              }}
                              className="px-3 py-1 bg-green-600 text-white rounded mr-2 hover:bg-green-700"
                            >
                              Approve
                            </button>
                            <button
                              onClick={async () => {
                                const reason = prompt('Please provide a reason for rejection:');
                                if (!reason) return;
                                try {
                                  const result = await rejectRCCA(rcca._id || rcca.id, reason, user?.id);
                                  if (result.error) {
                                    addNotification({ type: 'error', message: `Failed to reject RCCA: ${result.error}` });
                                  } else {
                                    addNotification({ type: 'error', message: `RCCA ${rcca.notificationNumber || rcca.id} rejected.`, reason });
                                    // Remove from pendingRCCAs immediately
                                    setPendingRCCAs(prev => prev.filter(item => (item._id || item.id) !== (rcca._id || rcca.id)));
                                    // Refresh all dashboard data including stats
                                    await refreshDashboardData();
                                  }
                                } catch (error) {
                                  console.error('Error rejecting RCCA:', error);
                                  addNotification({ type: 'error', message: 'Failed to reject RCCA. Please try again.' });
                                }
                              }}
                              className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600"
                            >
                              Reject
                            </button>
                          </>)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            {pendingRCCAs.length === 0 && (
              <div className="text-center py-12">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Approval RCCAs</h3>
                <p className="text-gray-500">All submitted RCCAs have been reviewed.</p>
                <p className="text-xs text-gray-400 mt-2">Debug: pendingRCCAs.length = {pendingRCCAs.length}</p>
              </div>
            )}
          </div>
        </div>
      )}

              {/* Approved RCCAs Section */}
        {showApprovedSection && (
          <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex justify-between items-center mb-8 rounded-xl px-6 py-5" style={{ background: 'linear-gradient(90deg, #f3e8ff 0%, #a78bfa 100%)' }}>
                <div className="flex items-center">
                  <button onClick={() => navigate('/dashboard')} className="mr-4 p-2 rounded-lg hover:bg-purple-100"><X className="w-6 h-6 text-purple-700" /></button>
                  <h1 className="text-3xl font-bold text-purple-900">Approved RCCAs</h1>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-purple-800 font-medium">{isAdmin ? 'All approved RCCAs in the system' : ''}</div>
                  <button
                    onClick={() => {
                      setChartType('approved');
                      setShowCharts(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <BarChart className="w-4 h-4" />
                    View Charts
                  </button>
                </div>
              </div>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notification #</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(isAdmin
                      ? rccas.filter(r => r.status === 'Approved' && r.approvedBy && !['c005', 'c010'].includes(r.createdBy))
                      : rccas.filter(r => r.status === 'Approved' && (r.approvedBy === user?.id || r.createdBy === user?.id))
                    ).map((rcca) => (
                      <tr key={rcca._id || rcca.id}>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.notificationNumber}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.sapEquipment}</td>
                        <td className="px-3 py-3 text-sm text-gray-900 max-w-xs truncate" title={rcca.problemStatement || rcca.mentionProblem || rcca.description}>{rcca.problemStatement || rcca.mentionProblem || rcca.description}</td>
                        <td className="px-3 py-3 whitespace-nowrap"><span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Approved</span></td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : 'N/A'}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{userIdToNameWithFactory(rcca.createdBy)}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm font-medium space-x-1">
                          <button onClick={() => setViewingRCCA(rcca)} title="View" className="inline-flex items-center p-1 text-blue-600 hover:bg-blue-100 rounded"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => handleDownloadSinglePDF(rcca)} title="Download PDF" className="inline-flex items-center p-1 text-gray-700 hover:bg-gray-200 rounded"><FileText className="w-4 h-4" /></button>
                          <button onClick={() => handleDownloadSingleExcel(rcca)} title="Download Excel" className="inline-flex items-center p-1 text-green-600 hover:bg-green-100 rounded"><Download className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteRCCA(rcca, 'Approved RCCA')} title="Delete" className="inline-flex items-center p-1 text-red-600 hover:bg-red-100 rounded"><Trash2 className="w-4 h-4" /></button>
                          {isAdmin && (() => {
                            let canEdit = true;
                            if (rcca.status === 'Approved') {
                              const approvedDate = rcca.approvedAt || rcca.updatedAt || rcca.completedAt || rcca.createdAt;
                              if (approvedDate) {
                                const approvedTime = new Date(approvedDate).getTime();
                                const now = Date.now();
                                const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
                                if (now - approvedTime > sevenDaysMs) {
                                  canEdit = false;
                                }
                              } else {
                                canEdit = false;
                              }
                            }
                            return (
                              <button
                                onClick={() => {
                                  if (canEdit) {
                                    localStorage.setItem('editingRCCA', JSON.stringify(rcca));
                                    navigate('/rcca-form');
                                  }
                                }}
                                title={canEdit ? 'Edit' : 'Editing disabled after 7 days of approval'}
                                className={`inline-flex items-center p-1 ${canEdit ? 'text-yellow-600 hover:bg-yellow-100' : 'text-gray-400 cursor-not-allowed'} rounded`}
                                disabled={!canEdit}
                                style={canEdit ? {} : { pointerEvents: 'auto' }}
                              >
                                <EditIcon className="w-4 h-4" />
                              </button>
                            );
                          })()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            {((isAdmin ? rccas.filter(r => r.status === 'Approved' && r.approvedBy && !['c005', 'c010'].includes(r.createdBy)) : rccas.filter(r => r.status === 'Approved' && (r.approvedBy === user?.id || r.createdBy === user?.id))).length === 0) && (
              <div className="text-center py-12"><CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" /><h3 className="text-lg font-medium text-gray-900 mb-2">No Approved RCCAs</h3><p className="text-gray-500">No RCCAs have been approved yet.</p></div>
            )}
          </div>
        </div>
      )}

              {/* Drafts Section */}
        {showDraftsSection && (
          <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="flex justify-between items-center mb-8 rounded-xl px-6 py-5" style={{ background: 'linear-gradient(90deg, #fff7ed 0%, #fdba74 100%)' }}>
                <div className="flex items-center">
                  <button onClick={() => navigate('/dashboard')} className="mr-4 p-2 rounded-lg hover:bg-orange-100"><X className="w-6 h-6 text-orange-700" /></button>
                  <h1 className="text-3xl font-bold text-orange-900">Drafts (In Progress)</h1>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-sm text-orange-800 font-medium">{isAdmin ? 'All drafts in the system' : ''}</div>
                  <button
                    onClick={() => {
                      setChartType('drafts');
                      setShowCharts(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    <BarChart className="w-4 h-4" />
                    View Charts
                  </button>
                </div>
              </div>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notification #</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {(isAdmin
                      ? pendingRCCAs.filter(r => r.status === 'Draft')
                      : (() => {
                          const pendingDrafts = pendingRCCAs.filter(r => r.status === 'Draft' && canUserEditRCCA(r));
                          const localDrafts = getLocalDrafts();
                          const allDraftsMap = new Map();
                          for (const d of [...pendingDrafts, ...localDrafts]) allDraftsMap.set(d.id, d);
                          return Array.from(allDraftsMap.values());
                        })()
                    ).map((rcca) => (
                      <tr key={rcca._id || rcca.id}>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.notificationNumber || 'N/A'}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.sapEquipment || 'N/A'}</td>
                        <td className="px-3 py-3 text-sm text-gray-900 max-w-xs truncate" title={rcca.problemDescription || rcca.mentionProblem || rcca.description}>{rcca.problemDescription || rcca.mentionProblem || rcca.description || 'N/A'}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-orange-600 font-bold">Draft</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : 'N/A'}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{userIdToNameWithFactory(rcca.createdBy)}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm font-medium space-x-1">
                          <button onClick={() => setViewingRCCA(rcca)} title="View" className="inline-flex items-center p-1 text-blue-600 hover:bg-blue-100 rounded"><Eye className="w-4 h-4" /></button>
                          {canUserEditRCCA(rcca) && (
                            <button 
                              onClick={() => {
                                // Store the RCCA data in localStorage so it can be accessed by the form
                                localStorage.setItem('editingRCCA', JSON.stringify(rcca));
                                navigate('/rcca-form');
                              }} 
                              title="Edit" 
                              className="inline-flex items-center p-1 text-yellow-600 hover:bg-yellow-100"
                            >
                              <EditIcon className="w-4 h-4" />
                            </button>
                          )}

                          <button onClick={() => handleDownloadSinglePDF(rcca)} title="Download PDF" className="inline-flex items-center p-1 text-gray-700 hover:bg-gray-200 rounded"><FileText className="w-4 h-4" /></button>
                          <button onClick={() => handleDownloadSingleExcel(rcca)} title="Download Excel" className="inline-flex items-center p-1 text-green-600 hover:bg-green-100 rounded"><Download className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteDraft(rcca)} title="Delete Draft" className="inline-flex items-center p-1 text-red-600 hover:bg-red-100 rounded"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
            </div>
            {((isAdmin ? pendingRCCAs.filter(r => r.status === 'Draft') : (() => { const pendingDrafts = pendingRCCAs.filter(r => r.status === 'Draft' && canUserEditRCCA(r)); const localDrafts = getLocalDrafts(); const allDraftsMap = new Map(); for (const d of [...pendingDrafts, ...localDrafts]) allDraftsMap.set(d.id, d); return Array.from(allDraftsMap.values()); })()).length === 0) && (
              <div className="text-center py-12"><BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" /><h3 className="text-lg font-medium text-gray-900 mb-2">No Drafts</h3><p className="text-gray-500">No RCCAs are in draft status.</p></div>
            )}
          </div>
        </div>
      )}
{/* Rejected RCCAs Section */}
{showRejectedSection && (
  <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8 rounded-xl px-6 py-5" style={{ background: 'linear-gradient(90deg, #fef2f2 0%, #fca5a5 100%)' }}>
        <div className="flex items-center">
          <button onClick={() => navigate('/dashboard')} className="mr-4 p-2 rounded-lg hover:bg-red-100"><X className="w-6 h-6 text-red-700" /></button>
          <h1 className="text-3xl font-bold text-red-900">Rejected RCCAs</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-sm text-red-800 font-medium">{isAdmin ? 'All rejected RCCAs in the system' : ''}</div>
          <button
            onClick={() => {
              setChartType('rejected');
              setShowCharts(true);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <BarChart className="w-4 h-4" />
            View Charts
          </button>
        </div>
      </div>
              <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notification #</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rejection Reason</th>
                  <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
              {(isAdmin
                ? rccas.filter(r => {
                  // Only show rejected RCCAs that haven't been resubmitted
                  // Check if there's a corresponding pending RCCA (which means it was resubmitted)
                  const hasPendingResubmission = pendingRCCAs.some(pending => 
                    pending.originalRCCAId === (r._id || r.id) || 
                    pending.notificationNumber === r.notificationNumber
                  );
                  return r.status === 'Rejected' && !hasPendingResubmission;
                })
                : rccas.filter(r => {
                  // Only show user's rejected RCCAs that haven't been resubmitted
                  const hasPendingResubmission = pendingRCCAs.some(pending => 
                    pending.originalRCCAId === (r._id || r.id) || 
                    pending.notificationNumber === r.notificationNumber
                  );
                  return r.status === 'Rejected' && r.createdBy === user?.id && !hasPendingResubmission;
                })
              ).map((rcca) => (
                <tr key={rcca._id || rcca.id}>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.notificationNumber || 'N/A'}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.sapEquipment || 'N/A'}</td>
                  <td className="px-3 py-3 text-sm text-gray-900 max-w-xs truncate" title={rcca.problemStatement || rcca.mentionProblem || rcca.description}>
                    {rcca.problemStatement || rcca.mentionProblem || rcca.description || 'N/A'}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Rejected</span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : 'N/A'}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{userIdToNameWithFactory(rcca.createdBy)}</td>
                  <td className="px-3 py-3 text-sm text-gray-900 max-w-xs truncate" title={rcca.rejectionReason}>
                    {rcca.rejectionReason || 'N/A'}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm font-medium space-x-1">
                    <button onClick={() => setViewingRCCA(rcca)} title="View" className="inline-flex items-center p-1 text-blue-600 hover:bg-blue-100 rounded"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => handleDownloadSinglePDF(rcca)} title="Download PDF" className="inline-flex items-center p-1 text-gray-700 hover:bg-gray-200 rounded"><FileText className="w-4 h-4" /></button>
                    <button onClick={() => handleDownloadSingleExcel(rcca)} title="Download Excel" className="inline-flex items-center p-1 text-green-600 hover:bg-green-100 rounded"><Download className="w-4 h-4" /></button>
                    <button onClick={() => handleDeleteRCCA(rcca, 'Rejected RCCA')} title="Delete" className="inline-flex items-center p-1 text-red-600 hover:bg-red-100 rounded"><Trash2 className="w-4 h-4" /></button>
                    {!isAdmin && canUserEditRCCA(rcca) && (
                      <button 
                        onClick={() => {
                          // Store the RCCA data in localStorage so it can be accessed by the form
                          localStorage.setItem('editingRCCA', JSON.stringify(rcca));
                          navigate('/rcca-form');
                        }} 
                        title="Edit and Resubmit" 
                        className="inline-flex items-center p-1 text-yellow-600 hover:bg-yellow-100"
                      >
                        <EditIcon className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {((isAdmin 
        ? rccas.filter(r => {
          const hasPendingResubmission = pendingRCCAs.some(pending => 
            pending.originalRCCAId === (r._id || r.id) || 
            pending.notificationNumber === r.notificationNumber
          );
          return r.status === 'Rejected' && !hasPendingResubmission;
        })
        : rccas.filter(r => {
          const hasPendingResubmission = pendingRCCAs.some(pending => 
            pending.originalRCCAId === (r._id || r.id) || 
            pending.notificationNumber === r.notificationNumber
          );
          return r.status === 'Rejected' && r.createdBy === user?.id && !hasPendingResubmission;
        })
      ).length === 0) && (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Rejected RCCAs</h3>
          <p className="text-gray-500">No RCCAs have been rejected yet.</p>
        </div>
      )}
    </div>
  </div>
)}

{showPieModal && (
  <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center">
          <button onClick={() => setShowPieModal(false)} className="mr-4 p-2 rounded-lg hover:bg-gray-100"><X className="w-6 h-6 text-gray-700" /></button>
          <h1 className="text-3xl font-bold text-gray-900">Total Approved RCCAs</h1>
        </div>
        <div className="text-sm text-gray-500">Showing all approved RCCAs in the system</div>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notification #</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {rccas.map((rcca) => (
                <tr key={rcca._id || rcca.id}>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.notificationNumber || 'N/A'}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.sapEquipment || 'N/A'}</td>
                  <td className="px-3 py-3 text-sm text-gray-900 max-w-xs truncate" title={rcca.problemStatement || rcca.mentionProblem || rcca.description}>
                    {rcca.problemStatement || rcca.mentionProblem || rcca.description || 'N/A'}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      rcca.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      rcca.status === 'Submitted' ? 'bg-blue-100 text-blue-800' :
                      rcca.status === 'Draft' ? 'bg-gray-100 text-gray-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {rcca.status || 'Draft'}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : 'N/A'}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{userIdToNameWithFactory(rcca.createdBy)}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm font-medium space-x-1">
                    <button onClick={() => setViewingRCCA(rcca)} title="View" className="inline-flex items-center p-1 text-blue-600 hover:bg-blue-100 rounded"><Eye className="w-4 h-4" /></button>
                    <button onClick={() => handleDownloadSinglePDF(rcca)} title="Download PDF" className="inline-flex items-center p-1 text-gray-700 hover:bg-gray-200 rounded"><FileText className="w-4 h-4" /></button>
                    <button onClick={() => handleDownloadSingleExcel(rcca)} title="Download Excel" className="inline-flex items-center p-1 text-green-600 hover:bg-green-100 rounded"><Download className="w-4 h-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {rccas.length === 0 && (
        <div className="text-center py-12">
          <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No RCCAs Found</h3>
          <p className="text-gray-500">There are no RCCAs in the system yet.</p>
        </div>
      )}
    </div>
  </div>
)}
      {/* Notifications Modal */}
      {showNotifications && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-lg relative">
            <button onClick={() => setShowNotifications(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl font-bold" aria-label="Close">×</button>
            <h2 className="text-xl font-bold mb-4 flex items-center"><Bell className="w-5 h-5 mr-2 text-blue-500" />Notifications</h2>
            {notifications.length === 0 ? (<div className="text-gray-500 text-center">No notifications yet.</div>) : (
              <ul className="space-y-3 max-h-72 overflow-y-auto">
                {notifications.map((notif, idx) => (
                  <li key={notif._id || idx} className={`p-3 rounded-lg border ${notif.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <div className="font-semibold">{notif.message}</div>
                    {notif.reason && <div className="text-xs text-gray-500">Reason: {notif.reason}</div>}
                    {notif.createdAt && (
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(notif.createdAt).toLocaleString()}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* View RCCA Modal */}
      {viewingRCCA && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-[#F9FAFB] rounded-lg shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-y-auto">
            {/* Header */}
            <div className="bg-[#4169E1] text-white p-6 rounded-t-lg">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold">View RCCA: {viewingRCCA.title || viewingRCCA.id}</h3>
                  <div className="flex items-center gap-4 mt-2 text-sm">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      viewingRCCA.status === 'Approved' ? 'bg-green-100 text-green-800' :
                      viewingRCCA.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                      viewingRCCA.status === 'Submitted' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {viewingRCCA.status}
                    </span>
                    <span>Created: {new Date(viewingRCCA.createdAt).toLocaleDateString()}</span>
                    <span>Factory: {viewingRCCA.factoryName || 'N/A'}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setViewingRCCA(null)} 
                  className="text-white hover:text-gray-200 text-3xl font-bold p-2 rounded-full hover:bg-white hover:bg-opacity-20 transition-colors"
                >
                  ×
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Basic Info Section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                    Basic Information
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Problem Statement</label>
                      <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded border">
                        {viewingRCCA.mentionProblem || viewingRCCA.problemDescription || 'Not specified'}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Notification Number</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.notificationNumber || 'N/A'}</div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">SAP Equipment</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.sapEquipment || 'N/A'}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Customer Name</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.customerName || 'N/A'}</div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Error Category</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.errorCategory || 'N/A'}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Department</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.department || 'N/A'}</div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Where Happened</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.whereHappened || 'N/A'}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Problem Date</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.problemNoticedDate || 'N/A'}</div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Problem Time</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.problemNoticedTime || 'N/A'}</div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Shift</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.problemNoticedShift || 'N/A'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Team Information Section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                    Team Information
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">RCCA Champion</label>
                      <div className="text-sm text-gray-900">{viewingRCCA.rccaChampion || 'N/A'}</div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Champion Department</label>
                      <div className="text-sm text-gray-900">{viewingRCCA.championDepartment || 'N/A'}</div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Assigned Team Members</label>
                      <div className="text-sm text-gray-900">
                        {viewingRCCA.assignedMembers && viewingRCCA.assignedMembers.length > 0 ? (
                          <ul className="list-disc list-inside space-y-1">
                            {viewingRCCA.assignedMembers.map((member: any, index: number) => (
                              <li key={index}>{member.name || member.id} {member.department && `(${member.department})`}</li>
                            ))}
                          </ul>
                        ) : 'No team members assigned'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Created By</label>
                      <div className="text-sm text-gray-900">{viewingRCCA.createdBy || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                {/* Problem Details Section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                    Problem Details
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Problem Description</label>
                      <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded border min-h-[80px]">
                        {viewingRCCA.problemDescription || viewingRCCA.mentionProblem || 'No description provided'}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Number of Lots</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.numberOfLots || 'N/A'}</div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Total Quantity</label>
                        <div className="text-sm text-gray-900">{viewingRCCA.totalQuantity || 'N/A'}</div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Pieces Affected</label>
                      <div className="text-sm text-gray-900">{viewingRCCA.piecesAffected || 'N/A'}</div>
                    </div>
                    {viewingRCCA.videoLink && (
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Video Link</label>
                        <div className="text-sm text-blue-600 hover:text-blue-800">
                          <a href={viewingRCCA.videoLink} target="_blank" rel="noopener noreferrer">
                            {viewingRCCA.videoLink}
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Immediate Actions Section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                    Immediate Actions
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Immediate Corrective Actions</label>
                      <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded border min-h-[80px]">
                        {viewingRCCA.immediateActions || 'No immediate actions specified'}
                      </div>
                    </div>
                    {viewingRCCA.customerSorting || viewingRCCA.customerRework || viewingRCCA.customerReplacement ? (
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Customer Actions</label>
                        <div className="space-y-2 text-sm text-gray-900">
                          {viewingRCCA.customerSorting && (
                            <div><strong>Sorting:</strong> {viewingRCCA.customerSorting}</div>
                          )}
                          {viewingRCCA.customerRework && (
                            <div><strong>Rework:</strong> {viewingRCCA.customerRework}</div>
                          )}
                          {viewingRCCA.customerReplacement && (
                            <div><strong>Replacement:</strong> {viewingRCCA.customerReplacement}</div>
                          )}
                        </div>
                      </div>
                    ) : null}
                    {viewingRCCA.manufacturerSorting || viewingRCCA.manufacturerRework || viewingRCCA.manufacturerReplacement ? (
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Manufacturer Actions</label>
                        <div className="space-y-2 text-sm text-gray-900">
                          {viewingRCCA.manufacturerSorting && (
                            <div><strong>Sorting:</strong> {viewingRCCA.manufacturerSorting}</div>
                          )}
                          {viewingRCCA.manufacturerRework && (
                            <div><strong>Rework:</strong> {viewingRCCA.manufacturerRework}</div>
                          )}
                          {viewingRCCA.manufacturerReplacement && (
                            <div><strong>Replacement:</strong> {viewingRCCA.manufacturerReplacement}</div>
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>

                {/* Root Cause Analysis Section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                    Root Cause Analysis
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Root Cause Analysis</label>
                      <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded border min-h-[80px]">
                        {viewingRCCA.rootCauseAnalysis && viewingRCCA.rootCauseAnalysis.failureModes && viewingRCCA.rootCauseAnalysis.failureModes.length > 0 ? (
                          <div className="space-y-4">
                            {viewingRCCA.rootCauseAnalysis.failureModes.map((fm: any, index: number) => (
                              <div key={index} className="border-b border-gray-200 pb-3 last:border-b-0">
                                <div className="font-semibold text-gray-800 mb-2">
                                  Failure Mode {index + 1}: {fm.failureMode}
                                </div>
                                {fm.whys && fm.whys.length > 0 && (
                                  <div className="ml-4 mb-2">
                                    <div className="font-medium text-gray-700 mb-1">Why Analysis:</div>
                                    {fm.whys.map((whyObj: any, whyIndex: number) => (
                                      <div key={whyIndex} className="ml-4 mb-2">
                                        <div className="font-medium text-gray-600">
                                          Why {whyIndex + 1}: {whyObj.why}
                                        </div>
                                        {whyObj.reasons && whyObj.reasons.length > 0 && (
                                          <div className="ml-4 mt-1">
                                            <div className="text-sm text-gray-500 mb-1">Reasons:</div>
                                            {whyObj.reasons.map((reason: any, reasonIndex: number) => (
                                              <div key={reasonIndex} className="ml-4 text-sm text-gray-600">
                                                • {reason.text}
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}
                                {fm.howAvoided && (
                                  <div className="ml-4">
                                    <div className="font-medium text-gray-700 mb-1">How could this be avoided:</div>
                                    <div className="ml-4 text-gray-600 italic">{fm.howAvoided}</div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          'No root cause analysis provided'
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Causes & Effects</label>
                      <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded border min-h-[80px]">
                        {viewingRCCA.causesEffects || 'No causes and effects analysis provided'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Corrective Actions Section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                    Corrective Actions
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Corrective Actions</label>
                      <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded border min-h-[80px]">
                        {viewingRCCA.correctiveActions || 'No corrective actions specified'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Preventive Actions</label>
                      <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded border min-h-[80px]">
                        {viewingRCCA.preventiveActions || 'No preventive actions specified'}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Verification</label>
                      <div className="text-sm text-gray-900 bg-gray-50 p-3 rounded border min-h-[80px]">
                        {viewingRCCA.verification || 'No verification details provided'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Causes & Effects Analysis Section */}
                {viewingRCCA.causeEffectDetails && Object.keys(viewingRCCA.causeEffectDetails).some(category => 
                  viewingRCCA.causeEffectDetails[category] && viewingRCCA.causeEffectDetails[category].length > 0
                ) && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                      Causes & Effects Analysis 
                    </h4>
                    <div className="space-y-6">
                      {Object.entries(viewingRCCA.causeEffectDetails).map(([category, items]: [string, any]) => {
                        if (!items || items.length === 0) return null;
                        
                        return (
                          <div key={category} className="border border-gray-200 rounded-lg p-4">
                            <h5 className="font-semibold text-gray-800 mb-3 text-lg">{category}</h5>
                            <div className="space-y-3">
                              {items.map((item: any, index: number) => (
                                <div key={index} className="bg-gray-50 rounded p-3 border-l-4 border-blue-500">
                                  <div className="mb-2">
                                    <span className="font-medium text-gray-700">Potential Reason:</span>
                                    <div className="ml-2 text-gray-600">{item.reason}</div>
                                  </div>
                                  <div className="mb-2">
                                    <span className="font-medium text-gray-700">Cause?</span>
                                    <span className={`ml-2 px-2 py-1 rounded text-xs font-semibold ${
                                      item.isCause === true ? 'bg-green-100 text-green-800' : 
                                      item.isCause === false ? 'bg-red-100 text-red-800' : 
                                      'bg-gray-100 text-gray-800'
                                    }`}>
                                      {item.isCause === true ? 'Yes' : item.isCause === false ? 'No' : 'Not Determined'}
                                    </span>
                                  </div>
                                  {item.isCause === true && item.responsibility && (
                                    <div className="mb-2">
                                      <span className="font-medium text-gray-700">Responsibility:</span>
                                      <div className="ml-2 text-gray-600">{item.responsibility}</div>
                                    </div>
                                  )}
                                  {item.isCause === true && item.impact && (
                                    <div className="mb-2">
                                      <span className="font-medium text-gray-700">Impact Detail:</span>
                                      <div className="ml-2 text-gray-600">{item.impact}</div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Required at Customer Section */}
                {viewingRCCA.customerSorting || viewingRCCA.customerRework || viewingRCCA.customerReplacement ? (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                      Required at Customer
                    </h4>
                    <div className="space-y-3">
                      {viewingRCCA.customerSorting && (
                        <div>
                          <span className="font-medium text-gray-700">Sorting:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.customerSorting}</div>
                        </div>
                      )}
                      {viewingRCCA.customerRework && (
                        <div>
                          <span className="font-medium text-gray-700">Rework:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.customerRework}</div>
                        </div>
                      )}
                      {viewingRCCA.customerReplacement && (
                        <div>
                          <span className="font-medium text-gray-700">Replacement:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.customerReplacement}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}

                {/* Required at Manufacturer Section */}
                {viewingRCCA.manufacturerSorting || viewingRCCA.manufacturerRework || viewingRCCA.manufacturerReplacement ? (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                      Required at Manufacturer
                    </h4>
                    <div className="space-y-3">
                      {viewingRCCA.manufacturerSorting && (
                        <div>
                          <span className="font-medium text-gray-700">Sorting:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.manufacturerSorting}</div>
                        </div>
                      )}
                      {viewingRCCA.manufacturerRework && (
                        <div>
                          <span className="font-medium text-gray-700">Rework:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.manufacturerRework}</div>
                        </div>
                      )}
                      {viewingRCCA.manufacturerReplacement && (
                        <div>
                          <span className="font-medium text-gray-700">Replacement:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.manufacturerReplacement}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}

                {/* Required on parts In transit Section */}
                {viewingRCCA.inTransitPreDelivery || viewingRCCA.inTransitSorting || viewingRCCA.inTransitRework || (viewingRCCA.inTransitActions && viewingRCCA.inTransitActions.length > 0) ? (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                      Required on parts In transit
                    </h4>
                    <div className="space-y-4">
                      {viewingRCCA.inTransitPreDelivery && (
                        <div>
                          <span className="font-medium text-gray-700">Pre-Delivery:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.inTransitPreDelivery}</div>
                        </div>
                      )}
                      {viewingRCCA.inTransitSorting && (
                        <div>
                          <span className="font-medium text-gray-700">Sorting:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.inTransitSorting}</div>
                        </div>
                      )}
                      {viewingRCCA.inTransitRework && (
                        <div>
                          <span className="font-medium text-gray-700">Rework:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.inTransitRework}</div>
                        </div>
                      )}
                      {viewingRCCA.inTransitActions && viewingRCCA.inTransitActions.length > 0 && (
                        <div>
                          <span className="font-medium text-gray-700">Actions:</span>
                          <div className="ml-2 space-y-2">
                            {viewingRCCA.inTransitActions.map((action: any, index: number) => (
                              <div key={index} className="border border-gray-200 rounded p-3 bg-gray-50">
                                <div className="text-sm text-gray-600">
                                  <strong>Action {index + 1}:</strong> {action.action}
                                </div>
                                {action.implementedBy && (
                                  <div className="text-sm text-gray-500 mt-1">
                                    <strong>Implemented By:</strong> {action.implementedBy}
                                  </div>
                                )}
                                {action.verifiedBy && (
                                  <div className="text-sm text-gray-500 mt-1">
                                    <strong>Verified By:</strong> {action.verifiedBy}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {viewingRCCA.inTransitImplementedBy && (
                        <div>
                          <span className="font-medium text-gray-700">Implemented By:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.inTransitImplementedBy}</div>
                        </div>
                      )}
                      {viewingRCCA.inTransitVerifiedBy && (
                        <div>
                          <span className="font-medium text-gray-700">Verified By:</span>
                          <div className="ml-2 text-gray-600">{viewingRCCA.inTransitVerifiedBy}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}

                {/* Permanent Actions Section */}
                {viewingRCCA.permanentActions && viewingRCCA.permanentActions.length > 0 && (
                  <div className="bg-white rounded-lg shadow-md p-6">
                    <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                      Actions Required for a Permanent Solution
                    </h4>
                    <div className="space-y-4">
                      {viewingRCCA.permanentActions.map((action: any, index: number) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                          <div className="font-semibold text-gray-800 mb-2">
                            Action {index + 1}
                          </div>
                          <div className="space-y-2 text-sm">
                            {action.actionsToImplement && (
                              <div>
                                <span className="font-medium text-gray-700">Actions to Implement:</span>
                                <div className="ml-2 text-gray-600">{action.actionsToImplement}</div>
                              </div>
                            )}
                            {action.dateImplemented && (
                              <div>
                                <span className="font-medium text-gray-700">Date Implemented:</span>
                                <div className="ml-2 text-gray-600">{action.dateImplemented}</div>
                              </div>
                            )}
                            {action.championName && (
                              <div>
                                <span className="font-medium text-gray-700">Champion:</span>
                                <div className="ml-2 text-gray-600">{action.championName}</div>
                              </div>
                            )}
                            {action.verifiedBy && (
                              <div>
                                <span className="font-medium text-gray-700">Verified By:</span>
                                <div className="ml-2 text-gray-600">{action.verifiedBy}</div>
                              </div>
                            )}
                            {action.verificationMethod && (
                              <div>
                                <span className="font-medium text-gray-700">Verification Method:</span>
                                <div className="ml-2 text-gray-600">{action.verificationMethod}</div>
                              </div>
                            )}
                            {action.relatedFailureModes && action.relatedFailureModes.length > 0 && (
                              <div>
                                <span className="font-medium text-gray-700">Related Failure Modes:</span>
                                <div className="ml-2 text-gray-600">
                                  {action.relatedFailureModes.join(', ')}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Status and Timeline Section */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                    <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                    Status & Timeline
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-1">Current Status</label>
                      <div className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                        viewingRCCA.status === 'Approved' ? 'bg-green-100 text-green-800' :
                        viewingRCCA.status === 'Rejected' ? 'bg-red-100 text-red-800' :
                        viewingRCCA.status === 'Submitted' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {viewingRCCA.status}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Created Date</label>
                        <div className="text-sm text-gray-900">
                          {viewingRCCA.createdAt ? new Date(viewingRCCA.createdAt).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Last Updated</label>
                        <div className="text-sm text-gray-900">
                          {viewingRCCA.updatedAt ? new Date(viewingRCCA.updatedAt).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                    </div>
                    {viewingRCCA.rejectionReason && (
                      <div>
                        <label className="block text-sm font-bold text-[#FF6347] mb-1">Rejection Reason</label>
                        <div className="text-sm text-[#FF6347] bg-red-50 p-3 rounded border">
                          {viewingRCCA.rejectionReason}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Images Section (if available) */}
                {(viewingRCCA.beforeImages?.length > 0 || viewingRCCA.afterImages?.length > 0) && (
                  <div className="bg-white rounded-lg shadow-md p-6 lg:col-span-2">
                    <h4 className="text-lg font-bold text-[#4169E1] mb-4 flex items-center gap-2">
                      <div className="w-2 h-2 bg-[#4169E1] rounded-full"></div>
                      Images
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {viewingRCCA.beforeImages?.length > 0 && (
                        <div>
                          <h5 className="font-semibold text-gray-700 mb-3">Before Images</h5>
                          <div className="grid grid-cols-2 gap-2">
                            {viewingRCCA.beforeImages.map((img: any, index: number) => (
                              <div key={index} className="relative group">
                                <img 
                                  src={img.url} 
                                  alt={`Before ${index + 1}`} 
                                  className="w-full h-32 object-cover rounded border cursor-pointer hover:opacity-80 transition-opacity"
                                  onClick={() => setSelectedImage({ url: img.url, description: img.description || `Before Image ${index + 1}`, type: 'Before' })}
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                    target.nextElementSibling?.classList.remove('hidden');
                                  }}
                                />
                                <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 11-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 11-1.414-1.414L13.586 5H12z" clipRule="evenodd" />
                                  </svg>
                                </div>
                                <div className="hidden w-full h-32 bg-gray-200 rounded border flex items-center justify-center text-gray-500 text-xs">
                                  Image failed to load
                                </div>
                                {img.description && (
                                  <div className="text-xs text-gray-600 mt-1">{img.description}</div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {viewingRCCA.afterImages?.length > 0 && (
                        <div>
                          <h5 className="font-semibold text-gray-700 mb-3">After Images</h5>
                          <div className="grid grid-cols-2 gap-2">
                            {viewingRCCA.afterImages.map((img: any, index: number) => (
                              <div key={index} className="relative group">
                                <img 
                                  src={img.url} 
                                  alt={`After ${index + 1}`} 
                                  className="w-full h-32 object-cover rounded border cursor-pointer hover:opacity-80 transition-opacity"
                                  onClick={() => setSelectedImage({ url: img.url, description: img.description || `After Image ${index + 1}`, type: 'After' })}
                                  onError={(e) => {
                                    const target = e.target as HTMLImageElement;
                                    target.style.display = 'none';
                                    target.nextElementSibling?.classList.remove('hidden');
                                  }}
                                />
                                <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H6.414l2.293 2.293a1 1 0 11-1.414 1.414L5 6.414V8a1 1 0 01-2 0V4zm9 1a1 1 0 010-2h4a1 1 0 011 1v4a1 1 0 01-2 0V6.414l-2.293 2.293a1 1 0 11-1.414-1.414L13.586 5H12z" clipRule="evenodd" />
                                  </svg>
                                </div>
                                <div className="hidden w-full h-32 bg-gray-200 rounded border flex items-center justify-center text-gray-500 text-xs">
                                  Image failed to load
                                </div>
                                {img.description && (
                                  <div className="text-xs text-gray-600 mt-1">{img.description}</div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex justify-end pt-6 border-t border-gray-200 mt-6">
                <button 
                  onClick={() => setViewingRCCA(null)} 
                  className="px-6 py-3 bg-[#4169E1] text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}



      {/* Fullscreen Department Bar Chart Modal */}
      {showPieModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 transition-opacity duration-300">
          <div
            className={`bg-white rounded-xl p-8 max-w-4xl w-full mx-4 shadow-lg relative flex flex-col transform transition-all duration-300 ${pieModalVisible ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}
            style={{ minHeight: 500 }}
          >
            <button onClick={closePieModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold" aria-label="Close">×</button>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-semibold text-gray-900">RCCAs by Department</h3>
              <div className="flex items-center gap-2">
                <label className="text-xs text-gray-500">Filter:</label>
                <select
                  value={selectedPieFactory}
                  onChange={e => setSelectedPieFactory(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                >
                  <option value="All">All Factories</option>
                  <option value="DPL 1">DPL 1</option>
                  <option value="DPL 2">DPL 2</option>
                  <option value="URIL">URIL</option>
                </select>
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center" style={{ minHeight: 500 }}>
              {currentDepartmentChartData ? (
                <Bar 
                  data={currentDepartmentChartData} 
                  options={{ ...departmentChartOptions, maintainAspectRatio: false }}
                />
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Department Data Available</h3>
                  <p className="text-gray-500">
                    {selectedPieFactory === 'All' 
                      ? 'No RCCAs with department information found across all factories.' 
                      : `No RCCAs with department information found for ${selectedPieFactory}.`}
                  </p>
                  <p className="text-sm text-gray-400 mt-2">RCCAs without department information are excluded from this chart.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showTrendModal && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 transition-opacity duration-300">
          <div
            className={`bg-white rounded-xl p-8 max-w-4xl w-full mx-4 shadow-lg relative flex flex-col transform transition-all duration-300 ${trendModalVisible ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}
            style={{ minHeight: 600, height: 600, width: 1000, maxWidth: '100%' }}
          >
            <button onClick={closeTrendModal} className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold" aria-label="Close">×</button>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-2xl font-semibold text-gray-900">RCCA Trend ({trendPeriod})</h3>
              {/* Removed the FilterIcon button as requested */}
            </div>
            <div className="mb-4 flex flex-col sm:flex-row sm:items-end gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Factory Filter</label>
                <select
                  value={selectedTrendFactory}
                  onChange={e => setSelectedTrendFactory(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  style={{ maxWidth: 200 }}
                >
                  <option value="All">All</option>
                  {factoryOptions.map(fac => (
                    <option key={fac} value={fac}>{fac}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {trendPeriod === 'Custom' ? 'Date Range' : 'All Time'}
                </label>
                {trendPeriod === 'Custom' ? (
                  <div className="flex gap-2">
                    <input
                      type="date"
                      value={trendCustomRange ? trendCustomRange.from.toISOString().slice(0, 10) : ''}
                      onChange={e => {
                        if (!trendCustomRange) return;
                        const from = new Date(e.target.value);
                        from.setHours(0, 0, 0, 0);
                        setTrendCustomRange({ ...trendCustomRange, from });
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      style={{ maxWidth: 120 }}
                    />
                    <span className="self-center">to</span>
                    <input
                      type="date"
                      value={trendCustomRange ? trendCustomRange.to.toISOString().slice(0, 10) : ''}
                      onChange={e => {
                        if (!trendCustomRange) return;
                        const to = new Date(e.target.value);
                        to.setHours(23, 59, 59, 999);
                        setTrendCustomRange({ ...trendCustomRange, to });
                      }}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      style={{ maxWidth: 120 }}
                    />
                  </div>
                ) : (
                  <div className="px-3 py-2 text-gray-500 bg-gray-100 rounded-lg">
                    Showing all trends from beginning
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Period</label>
                <select
                  value={trendPeriod}
                  onChange={e => {
                    const period = e.target.value as 'Custom' | 'All Time';
                    setTrendPeriod(period);
                    if (period === 'Custom') {
                      // Default custom range: last 7 days
                      const to = new Date();
                      const from = new Date();
                      from.setDate(to.getDate() - 6);
                      from.setHours(0, 0, 0, 0);
                      to.setHours(23, 59, 59, 999);
                      setTrendCustomRange({ from, to });
                    } else {
                      // All Time - no custom range needed
                      setTrendCustomRange(null);
                    }
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  style={{ maxWidth: 200 }}
                >
                  <option value="Custom">Custom Range</option>
                  <option value="All Time">All Time</option>
                </select>
              </div>
            </div>
            <div className="flex-1 flex items-center justify-center" style={{ height: '100%', width: '100%' }}>
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>
      )}

      {/* Total Approved RCCAs Section */}
      {showTotalRCCAsSection && (
        <div className="fixed inset-0 bg-white z-50 overflow-y-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-8 rounded-xl px-6 py-5" style={{ background: 'linear-gradient(90deg, #ecfdf5 0%, #6ee7b7 100%)' }}>
              <div className="flex items-center">
                <button onClick={() => navigate('/dashboard')} className="mr-4 p-2 rounded-lg hover:bg-green-100"><X className="w-6 h-6 text-green-700" /></button>
                <h1 className="text-3xl font-bold text-green-900">Total Approved RCCAs</h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-sm text-green-800 font-medium"></div>
                <button
                  onClick={() => {
                    setChartType('total-approved');
                    setShowCharts(true);
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <BarChart className="w-4 h-4" />
                  View Charts
                </button>
              </div>
            </div>
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Notification #</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {rccas.map((rcca) => (
                      <tr key={rcca._id || rcca.id}>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.notificationNumber || 'N/A'}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.sapEquipment || 'N/A'}</td>
                        <td className="px-3 py-3 text-sm text-gray-900 max-w-xs truncate" title={rcca.problemStatement || rcca.mentionProblem || rcca.description}>
                          {rcca.problemStatement || rcca.mentionProblem || rcca.description || 'N/A'}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Approved</span>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : 'N/A'}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">{userIdToNameWithFactory(rcca.createdBy)}</td>
                        <td className="px-3 py-3 whitespace-nowrap text-sm font-medium space-x-1">
                          <button onClick={() => setViewingRCCA(rcca)} title="View" className="inline-flex items-center p-1 text-blue-600 hover:bg-blue-100 rounded"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => handleDownloadSinglePDF(rcca)} title="Download PDF" className="inline-flex items-center p-1 text-gray-700 hover:bg-gray-200 rounded"><FileText className="w-4 h-4" /></button>
                          <button onClick={() => handleDownloadSingleExcel(rcca)} title="Download Excel" className="inline-flex items-center p-1 text-green-600 hover:bg-green-100 rounded"><Download className="w-4 h-4" /></button>
                          <button onClick={() => handleDeleteRCCA(rcca, 'RCCA')} title="Delete" className="inline-flex items-center p-1 text-red-600 hover:bg-red-100 rounded"><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            {rccas.length === 0 && (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg">No approved RCCAs found</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Complaint/Feedback Modal */}
      {showComplaintModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-lg relative">
            <button onClick={() => setShowComplaintModal(false)} className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 text-2xl font-bold" aria-label="Close">×</button>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Lodge Complaint/Feedback</h2>
            <form onSubmit={(e) => { e.preventDefault(); handleComplaintSubmit(); }}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employee ID *</label>
                  <input
                    type="text"
                    value={complaintForm.id}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                    placeholder="Auto-populated from your login"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                  <input
                    type="text"
                    value={complaintForm.name}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                    placeholder="Auto-populated from your login"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Issue/Feedback *</label>
                  <textarea
                    value={complaintForm.issue}
                    onChange={(e) => setComplaintForm(prev => ({ ...prev, issue: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Describe your issue or provide feedback..."
                    rows={4}
                    required
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors"
                  >
                    Submit
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowComplaintModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating Chatbot Button */}
      <button
        onClick={onShowChatbot}
        className="fixed bottom-4 right-4 bg-transparent p-2 rounded-full shadow-lg hover:shadow-xl transition-all z-50"
        title="AI Chatbot Assistant"
      >
        <img 
          src={chatbotLogo} 
          alt="AI Assistant" 
          className="w-20 h-20 object-contain rounded-full"
        />
      </button>

      {/* Rule Book Modal */}
      <RuleBook isOpen={showRuleBook} onClose={() => setShowRuleBook(false)} />

      {/* Team Management Modal */}
      <TeamManagement isOpen={showTeamManagement} onClose={() => setShowTeamManagement(false)} user={user} isAdmin={isAdmin} />

      {/* RCCA Charts Modal */}
      {showCharts && (
        <RCCACharts
          rccas={rccas}
          pendingRCCAs={pendingRCCAs}
          title={chartType === 'total-approved' ? 'Total RCCAs' :
                 chartType === 'drafts' ? 'Drafts (In Progress)' :
                 chartType === 'approved' ? 'Approved RCCAs' :
                 chartType === 'pending-approval' ? 'Pending Approval RCCAs' :
                 'Rejected RCCAs'}
          type={chartType}
          onClose={() => setShowCharts(false)}
        />
      )}

      <ToastContainer position="top-right" autoClose={1000} aria-label="Notifications" />

      {/* Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">{selectedImage.description}</h3>
              <img src={selectedImage.url} alt={selectedImage.description} className="max-h-[80vh] w-full object-contain" />
              <p className="text-sm text-gray-600 mt-4">{selectedImage.description}</p>
            </div>
            <div className="flex justify-end p-6 border-t border-gray-200">
              <button
                onClick={() => setSelectedImage(null)}
                className="px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Department Bar Chart Modal */}
    </div>
  );
};

export default Dashboard;
