import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, FileText, Download, Edit as EditIcon, Trash as TrashIcon, CheckCircle, XCircle, X, Camera } from 'lucide-react';
import { rccaService } from '../services/api';
import * as XLSX from 'xlsx';
import { useLocation, useNavigate } from 'react-router-dom';
import { ERROR_CATEGORIES } from '../types/errorCategories';
import { RCCA } from '../types';
import RCCADocumentView from './RCCADocumentView';

interface RCCAListProps {
  onEdit: (rcca: RCCA) => void;
  isAdmin?: boolean;
  onBack?: () => void;
  user?: any;
  overdueOnly?: boolean;
}

interface Filters {
  search: string;
  department: string;
  priority: string;
  status: string;
  dateRange: string;
  createdBy: string;
  factory: string;
  errorCategory?: string;
}

function renderFieldValue(value: any): React.ReactNode {
  if (value === null || value === undefined) return <span className="text-gray-400">N/A</span>;
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return <span>{String(value)}</span>;
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-gray-400">Empty</span>;
    return (
      <ul className="list-disc pl-5 space-y-1">
        {value.map((item, idx) => (
          <li key={typeof item === 'object' && item !== null && 'id' in item ? item.id : idx}>{renderFieldValue(item)}</li>
        ))}
      </ul>
    );
  }
  if (typeof value === 'object') {
    return (
      <div className="ml-2 border-l-2 border-gray-100 pl-3">
        {Object.entries(value).map(([k, v]) => (
          <div key={k} className="mb-1">
            <span className="font-semibold text-gray-700">{k}:</span> {renderFieldValue(v)}
          </div>
        ))}
      </div>
    );
  }
  return <span>{String(value)}</span>;
}

const RCCAList: React.FC<RCCAListProps> = ({ isAdmin = false, onBack, user, overdueOnly, onEdit }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [rccas, setRccas] = useState<RCCA[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [deletingRCCA, setDeletingRCCA] = useState<RCCA | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);
  // const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [viewingRCCA, setViewingRCCA] = useState<RCCA | null>(null);
  const [approving, setApproving] = useState(false);
  const [rejectingRCCA, setRejectingRCCA] = useState<RCCA | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [selectedImage, setSelectedImage] = useState<{ url: string; description: string; type: string } | null>(null);
  const [imageViewer, setImageViewer] = useState<{
    images: any[];
    title: string;
  } | null>(null);
  
  const [filters, setFilters] = useState<Filters>({
    search: '',
    department: '',
    priority: '',
    status: '',
    dateRange: 'all',
    createdBy: '',
    factory: '',
    errorCategory: '',
  });

  // Parse status from query string and update filters.status
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const status = params.get('status') || '';
    setFilters(prev => ({ ...prev, status }));
  }, [location.search]);

  // Load RCCAs on component mount
  useEffect(() => {
    loadRCCAs();
  }, []);

  // User-friendly message if no RCCAs are loaded at all
  const noRCCAsLoaded = !loading && rccas.length === 0;

  const loadRCCAs = async () => {
    try {
      setLoading(true);
      setError(null);
      // Get both approved RCCAs and drafts from backend
      const [backendRCCAs, backendDrafts] = await Promise.all([
        rccaService.getRCCAs(),
        rccaService.getDrafts()
      ]);
      // Merge backend RCCAs and drafts
      const allRCCAs = [...backendRCCAs, ...backendDrafts];
      setRccas(allRCCAs);
    } catch (err) {
      setError('Failed to load RCCAs');
      console.error('Error loading RCCAs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Helper to get local drafts for the current user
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
    } catch {
      return [];
    }
  }

  // Helper function to check if current user can edit a specific RCCA
  const canUserEditRCCA = (rcca: RCCA): boolean => {
    if (!user) return false;
    
    // Check if RCCA has the new permission system
    if (rcca.editingPermissions) {
      const permissions = rcca.editingPermissions;
      
      // Creator always has permission
      if (permissions.creator === user.id) return true;
      
      // Admins have permission
      if (isAdmin && permissions.admins.includes(user.id)) return true;
      
      // For draft status: Team members have permission
      if (rcca.status === 'Draft' && permissions.teamMembers.includes(user.id)) {
        return true;
      }
      
      // For submitted status: Only creator and admins can edit
      if (rcca.status !== 'Draft') {
        return false; // Only creator and admins handled above
      }
      
      return false;
    }
    
    // Fallback for old RCCAs without permission system
    // Admins can edit any RCCA
    if (isAdmin) return true;
    
    // Creator can always edit their own RCCA
    if (String(rcca.createdBy).trim() === String(user.id).trim()) return true;
    
    // Check if user is a team member
    if (rcca.assignedMembers && Array.isArray(rcca.assignedMembers)) {
      return rcca.assignedMembers.some((member: any) => {
        // Handle both string and object formats
        const memberId = typeof member === 'string' ? member : member.id;
        return String(memberId).trim() === String(user.id).trim();
      });
    }
    
    return false;
  };

  // Filter RCCAs based on current filters and user role
  let filteredRCCAs: RCCA[];
  if (filters.status === 'Draft') {
    // Get drafts from the loaded RCCAs (which now includes backend drafts)
    const backendDrafts = rccas.filter(rcca => rcca.status === 'Draft');
    const localDrafts = getLocalDrafts();
    const allDraftsMap = new Map();
    for (const d of [...backendDrafts, ...localDrafts]) {
      allDraftsMap.set(d.id, d);
    }
    filteredRCCAs = Array.from(allDraftsMap.values());
    
    // Filter by permissions for non-admins
    if (!isAdmin) {
      filteredRCCAs = filteredRCCAs.filter(rcca => canUserEditRCCA(rcca));
    }
  } else if (filters.status === 'Approved') {
    // For approved RCCAs, show all for admins, but only those approved by current user for employees
    filteredRCCAs = rccas.filter(rcca => {
      if (isAdmin) {
        return rcca.status === 'Approved';
      } else {
        return rcca.status === 'Approved' && String(rcca.approvedBy).trim() === String(user?.id).trim();
      }
    });
  } else {
    filteredRCCAs = rccas.filter(rcca => {
      if (isAdmin) {
        // Admin can see all RCCAs with any filter
        const matchesSearch = !filters.search || 
          rcca.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.id?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.description?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.notificationNumber?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.sapEquipment?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.mentionProblem?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.problemDescription?.toLowerCase().includes(filters.search.toLowerCase());
        const matchesDepartment = !filters.department || rcca.department === filters.department;
        const matchesPriority = !filters.priority || rcca.priority === filters.priority;
        const matchesStatus = !filters.status || 
          (filters.status === 'Submitted' ? rcca.status === 'Submitted' : rcca.status === filters.status);
        const matchesCreatedBy = !filters.createdBy || rcca.createdBy?.includes(filters.createdBy);
        const matchesFactory = !filters.factory || rcca.factoryName === filters.factory;
        const matchesErrorCategory = !filters.errorCategory || rcca.errorCategory === filters.errorCategory;
        let matchesDateRange = true;
        if (filters.dateRange !== 'all' && rcca.createdAt) {
          const createdDate = new Date(rcca.createdAt);
          const now = new Date();
          const daysAgo = parseInt(filters.dateRange);
          const cutoffDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
          matchesDateRange = createdDate >= cutoffDate;
        }
        return matchesSearch && matchesDepartment && matchesPriority && matchesStatus && matchesCreatedBy && matchesFactory && matchesDateRange && matchesErrorCategory;
      } else {
        // For employees: show all RCCAs when no specific status filter is applied (Total RCCAs view)
        // but restrict to their own RCCAs for specific status filters
        const isSpecificStatusFilter = filters.status && filters.status !== '';
        const isOwnRCCA = String(rcca.createdBy).trim() === String(user?.id).trim();
        
        // If there's a specific status filter, only show employee's own RCCAs
        if (isSpecificStatusFilter && !isOwnRCCA) {
          return false;
        }
        
        const matchesSearch = !filters.search || 
          rcca.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.id?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.description?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.notificationNumber?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.sapEquipment?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.mentionProblem?.toLowerCase().includes(filters.search.toLowerCase()) ||
          rcca.problemDescription?.toLowerCase().includes(filters.search.toLowerCase());
        const matchesDepartment = !filters.department || rcca.department === filters.department;
        const matchesPriority = !filters.priority || rcca.priority === filters.priority;
        const matchesStatus = !filters.status || 
          (filters.status === 'Submitted' ? rcca.status === 'Submitted' : rcca.status === filters.status);
        const matchesCreatedBy = !filters.createdBy || rcca.createdBy?.includes(filters.createdBy);
        const matchesFactory = !filters.factory || rcca.factoryName === filters.factory;
        const matchesErrorCategory = !filters.errorCategory || rcca.errorCategory === filters.errorCategory;
        let matchesDateRange = true;
        if (filters.dateRange !== 'all' && rcca.createdAt) {
          const createdDate = new Date(rcca.createdAt);
          const now = new Date();
          const daysAgo = parseInt(filters.dateRange);
          const cutoffDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
          matchesDateRange = createdDate >= cutoffDate;
        }
        return matchesSearch && matchesDepartment && matchesPriority && matchesStatus && matchesCreatedBy && matchesFactory && matchesDateRange && matchesErrorCategory;
      }
    });
  }

  let tableRCCAs = filteredRCCAs;
  if (overdueOnly) {
    const now = new Date();
    tableRCCAs = filteredRCCAs.filter(rcca => {
      if (!rcca.createdAt) return false;
      const createdDate = new Date(rcca.createdAt);
      const daysDiff = (now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24);
      return (
        rcca.status === 'Submitted' &&
        !rcca.approvedBy &&
        daysDiff > 10
      );
    });
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Draft': return 'bg-gray-100 text-gray-800';
      case 'Submitted': return 'bg-blue-100 text-blue-800';
      case 'In Progress': return 'bg-yellow-100 text-yellow-800';
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Rejected': return 'bg-red-100 text-red-800';
      case 'Deleted': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      // case 'Critical': return 'bg-red-100 text-red-800';
      // case 'High': return 'bg-orange-100 text-orange-800';
      // case 'Medium': return 'bg-yellow-100 text-yellow-800';
      // case 'Low': return 'bg-green-100 text-green-800';
      // default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleView = (rcca: RCCA) => {
    setViewingRCCA(rcca);
  };

  const handleViewImages = (rcca: RCCA, type: 'before' | 'after') => {
    const images = type === 'before' ? rcca.beforeImages : rcca.afterImages;
    if (images && images.length > 0) {
      setImageViewer({
        images,
        title: `${type === 'before' ? 'Before' : 'After'} Images - ${rcca.notificationNumber || rcca.id}`
      });
    }
  };

  const handleDelete = (rcca: RCCA) => {
    setDeletingRCCA(rcca);
    setDeleteReason('');
  };

  // Update confirmDelete to handle localStorage drafts
  const confirmDelete = async () => {
    if (!deletingRCCA || !deleteReason.trim()) return;
    try {
      setDeleting(true);
      setError(null);
      // If local draft (no _id, only id)
      if (!deletingRCCA._id) {
        // Remove from localStorage
        const draftsJSON = localStorage.getItem('rccaDrafts') || '[]';
        let drafts = JSON.parse(draftsJSON);
        drafts = drafts.filter((d: any) => d.id !== deletingRCCA.id);
        localStorage.setItem('rccaDrafts', JSON.stringify(drafts));
        // Remove from UI
        setRccas(prev => prev.filter(rcca => (rcca._id || rcca.id) !== (deletingRCCA._id || deletingRCCA.id)));
      } else {
        // Backend draft
        await rccaService.deleteRCCA(deletingRCCA._id || deletingRCCA.id, deleteReason.trim());
        setRccas(prev => prev.filter(rcca => (rcca._id || rcca.id) !== (deletingRCCA._id || deletingRCCA.id)));
      }
      setDeletingRCCA(null);
      setDeleteReason('');
    } catch (err) {
      setError(`Failed to delete RCCA: ${err instanceof Error ? err.message : 'Unknown error'}`);
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadSingleExcel = (rcca: RCCA) => {
    try {
      const data = [{
        'RCCA ID': rcca.id || '',
        'Title': rcca.title || '',
        'Description': rcca.description || '',
        'Mention Problem': rcca.mentionProblem || '',
        'Department': rcca.department || '',
        'Priority': rcca.priority || '',
        'Status': rcca.status || '',
        'Created By': rcca.createdBy || '',
        'Created Date': rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : '',
        'Problem Statement': rcca.problemStatement || '',
        'Immediate Actions': rcca.immediateActions || '',
        'Root Cause Analysis': rcca.rootCauseAnalysis || '',
        'Corrective Actions': rcca.correctiveActions || '',
        'Preventive Actions': rcca.preventiveActions || '',
        'Verification': rcca.verification || '',
        'Effectiveness': rcca.effectiveness || '',
        'Lessons Learned': rcca.lessons || '',
        'Assigned To': rcca.assignedTo || '',
        'Due Date': rcca.dueDate || '',
        'Completed Date': rcca.completedDate || '',
        'Reviewed By': rcca.reviewedBy || '',
        'Approved By': rcca.approvedBy || '',
        'Cost': rcca.cost || '',
        'Impact': rcca.impact || '',
        'Risk Level': rcca.riskLevel || '',
        'Attachments': rcca.attachments?.join(', ') || ''
      }];

      const ws = XLSX.utils.json_to_sheet(data);
      
      // Auto-size columns
      const colWidths = Object.keys(data[0]).map(key => ({
        wch: Math.max(key.length, String(data[0][key as keyof typeof data[0]]).length) + 2
      }));
      ws['!cols'] = colWidths;

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'RCCA Report');
      
      XLSX.writeFile(wb, `RCCA_${rcca.id}_${new Date().toISOString().split('T')[0]}.xlsx`);
    } catch (err) {
      console.error('Error generating Excel:', err);
      setError('Failed to generate Excel file');
    }
  };

  const handleDownloadSinglePDF = (rcca: RCCA) => {
    try {
      // Helper function to get employee name
      const getEmployeeName = (id: string | undefined) => {
        if (!id) return 'N/A';
        return id;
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

      // Create HTML content that exactly matches the view modal layout
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>RCCA Report - ${rcca.notificationNumber || rcca.id}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 0; 
              padding: 20px; 
              background-color: #F9FAFB;
              color: #333;
            }
            .modal-container {
              background: #F9FAFB;
              max-width: 1200px;
              margin: 0 auto;
            }
            .header {
              background-color: #4169E1;
              color: white;
              padding: 24px;
              border-radius: 8px 8px 0 0;
            }
            .header h3 {
              margin: 0;
              font-size: 24px;
              font-weight: bold;
            }
            .header-info {
              display: flex;
              gap: 16px;
              margin-top: 8px;
              font-size: 14px;
            }
            .status-badge {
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
            .content {
              padding: 24px;
              background: white;
              border-radius: 0 0 8px 8px;
            }
            .grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 24px;
            }
            .section {
              background: white;
              border-radius: 8px;
              box-shadow: 0 1px 3px rgba(0,0,0,0.1);
              overflow: hidden;
            }
            .section-title {
              background-color: #4169E1;
              color: white;
              padding: 16px 20px;
              font-weight: bold;
              font-size: 16px;
              display: flex;
              align-items: center;
              gap: 8px;
            }
            .section-title::before {
              content: "";
              width: 8px;
              height: 8px;
              background-color: #4169E1;
              border-radius: 50%;
            }
            .section-content {
              padding: 20px;
            }
            .field {
              margin-bottom: 16px;
            }
            .field-label {
              font-weight: bold;
              color: #374151;
              margin-bottom: 4px;
              font-size: 14px;
            }
            .field-value {
              color: #111827;
              background-color: #f9fafb;
              padding: 12px;
              border-radius: 6px;
              border: 1px solid #d1d5db;
              min-height: 40px;
              font-size: 14px;
            }
            .text-area {
              white-space: pre-wrap;
              min-height: 80px;
            }
            .incident-description {
              background-color: #fef3c7;
              border: 2px solid #f59e0b;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
            }
            .incident-description h3 {
              margin: 0 0 12px 0;
              color: #92400e;
              font-size: 18px;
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
            .action-item {
              margin: 10px 0;
              padding: 12px;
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
            @media print {
              body { margin: 0; }
              .modal-container { max-width: none; }
            }
          </style>
        </head>
        <body>
          <div class="modal-container">
            <!-- Header -->
            <div class="header">
              <h3>View RCCA: ${rcca.title || rcca.id}</h3>
              <div class="header-info">
                <span class="status-badge status-${(rcca.status || 'draft').toLowerCase()}">
                  ${rcca.status || 'Draft'}
                </span>
                <span>Created: ${formatDate(rcca.createdAt)}</span>
                <span>Factory: ${rcca.factoryName || 'N/A'}</span>
              </div>
            </div>

            <!-- Content -->
            <div class="content">
              <div class="grid">
                <!-- Basic Info Section -->
                <div class="section">
                  <div class="section-title">Basic Information</div>
                  <div class="section-content">
                    <div class="field">
                      <div class="field-label">Problem Statement</div>
                      <div class="field-value text-area">${rcca.mentionProblem || rcca.problemDescription || 'Not specified'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Notification Number</div>
                      <div class="field-value">${rcca.notificationNumber || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">SAP Equipment</div>
                      <div class="field-value">${rcca.sapEquipment || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Customer Name</div>
                      <div class="field-value">${rcca.customerName || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Error Category</div>
                      <div class="field-value">${rcca.errorCategory || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Department</div>
                      <div class="field-value">${rcca.department || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Where Happened</div>
                      <div class="field-value">${rcca.whereHappened || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Problem Date</div>
                      <div class="field-value">${rcca.problemNoticedDate || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Problem Time</div>
                      <div class="field-value">${rcca.problemNoticedTime || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Shift</div>
                      <div class="field-value">${rcca.problemNoticedShift || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                <!-- Team Information Section -->
                <div class="section">
                  <div class="section-title">Team Information</div>
                  <div class="section-content">
                    <div class="field">
                      <div class="field-label">RCCA Champion</div>
                      <div class="field-value">${getEmployeeName(rcca.rccaChampion)}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Champion Department</div>
                      <div class="field-value">${rcca.championDepartment || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Assigned Team Members</div>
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
                      <div class="field-label">Created By</div>
                      <div class="field-value">${rcca.createdBy || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                <!-- Problem Details Section -->
                <div class="section">
                  <div class="section-title">Problem Details</div>
                  <div class="section-content">
                    <div class="field">
                      <div class="field-label">Problem Description</div>
                      <div class="field-value text-area">${rcca.problemDescription || rcca.mentionProblem || 'No description provided'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Number of Lots</div>
                      <div class="field-value">${rcca.numberOfLots || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Total Quantity</div>
                      <div class="field-value">${rcca.totalQuantity || 'N/A'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Pieces Affected</div>
                      <div class="field-value">${rcca.piecesAffected || 'N/A'}</div>
                    </div>
                    ${rcca.videoLink ? `
                      <div class="field">
                        <div class="field-label">Video Link</div>
                        <div class="field-value" style="color: #2563eb;">${rcca.videoLink}</div>
                      </div>
                    ` : ''}
                  </div>
                </div>

                <!-- Immediate Actions Section -->
                <div class="section">
                  <div class="section-title">Immediate Actions</div>
                  <div class="section-content">
                    <div class="field">
                      <div class="field-label">Immediate Corrective Actions</div>
                      <div class="field-value text-area">${rcca.immediateActions || 'No immediate actions specified'}</div>
                    </div>
                    ${rcca.customerSorting || rcca.customerRework || rcca.customerReplacement ? `
                      <div class="field">
                        <div class="field-label">Customer Actions</div>
                        <div class="field-value">
                          ${rcca.customerSorting ? `<div><strong>Sorting:</strong> ${rcca.customerSorting}</div>` : ''}
                          ${rcca.customerRework ? `<div><strong>Rework:</strong> ${rcca.customerRework}</div>` : ''}
                          ${rcca.customerReplacement ? `<div><strong>Replacement:</strong> ${rcca.customerReplacement}</div>` : ''}
                        </div>
                      </div>
                    ` : ''}
                    ${rcca.manufacturerSorting || rcca.manufacturerRework || rcca.manufacturerReplacement ? `
                      <div class="field">
                        <div class="field-label">Manufacturer Actions</div>
                        <div class="field-value">
                          ${rcca.manufacturerSorting ? `<div><strong>Sorting:</strong> ${rcca.manufacturerSorting}</div>` : ''}
                          ${rcca.manufacturerRework ? `<div><strong>Rework:</strong> ${rcca.manufacturerRework}</div>` : ''}
                          ${rcca.manufacturerReplacement ? `<div><strong>Replacement:</strong> ${rcca.manufacturerReplacement}</div>` : ''}
                        </div>
                      </div>
                    ` : ''}
                  </div>
                </div>

                <!-- Root Cause Analysis Section -->
                <div class="section">
                  <div class="section-title">Root Cause Analysis</div>
                  <div class="section-content">
                    <div class="field">
                      <div class="field-label">Root Cause Analysis</div>
                      <div class="field-value text-area">
                        ${rcca.rootCauseAnalysis && rcca.rootCauseAnalysis.failureModes && rcca.rootCauseAnalysis.failureModes.length > 0 ? 
                          rcca.rootCauseAnalysis.failureModes.map((fm: any, index: number) => `
                            <div class="failure-mode">
                              <strong>Failure Mode ${index + 1}:</strong> ${fm.failureMode || 'N/A'}
                              ${fm.whys && fm.whys.length > 0 ? 
                                fm.whys.map((why: string, whyIndex: number) => `
                                  <div style="margin: 8px 0; padding-left: 20px;"><strong>Why ${whyIndex + 1}:</strong> ${why}</div>
                                `).join('') : ''
                              }
                              ${fm.howAvoided ? `<div style="margin: 8px 0; padding-left: 20px;"><strong>How could this be avoided:</strong> ${fm.howAvoided}</div>` : ''}
                            </div>
                          `).join('') : 'No failure modes documented'
                        }
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Corrective Actions Section -->
                <div class="section">
                  <div class="section-title">Corrective Actions</div>
                  <div class="section-content">
                    <div class="field">
                      <div class="field-label">Corrective Actions</div>
                      <div class="field-value text-area">${rcca.correctiveActions || 'No corrective actions specified'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Preventive Actions</div>
                      <div class="field-value text-area">${rcca.preventiveActions || 'No preventive actions specified'}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Verification</div>
                      <div class="field-value text-area">${rcca.verification || 'No verification documented'}</div>
                    </div>
                  </div>
                </div>

             <!-- Causes & Effects Analysis - Ishikawa Diagram -->
${rcca.causeEffectDetails && Object.keys(rcca.causeEffectDetails).some(category => 
  rcca.causeEffectDetails[category] && rcca.causeEffectDetails[category].length > 0
) ? `
  <div class="section">
    <div class="section-title">CAUSES & EFFECTS ANALYSIS (ISHIKAWA DIAGRAM)</div>
    <div class="section-content" style="overflow-x: auto;">
      <!-- Fishbone Diagram Container -->
      <div style="position: relative; width: 900px; height: 500px; margin: 0 auto;">
        <!-- Main Bone (horizontal line) -->
        <div style="position: absolute; left: 50px; top: 250px; width: 800px; height: 2px; background-color: #333;"></div>
        
        <!-- Fish Head (arrow) -->
        <div style="position: absolute; left: 850px; top: 230px; width: 50px; height: 40px; background-color: #333; clip-path: polygon(0% 50%, 100% 0%, 100% 100%);"></div>
        
        <!-- Problem/Effect Box -->
        <div style="position: absolute; left: 850px; top: 220px; transform: translateX(-100%); padding: 10px; background-color: #fef2f2; border: 2px solid #dc2626; border-radius: 5px; width: 200px; text-align: center;">
          <div style="font-weight: bold; color: #dc2626;">Problem / Defect</div>
          <div style="font-size: 12px;">${rcca.problemDescription || rcca.problemStatement || 'Problem not specified'}</div>
        </div>
        
        <!-- Category Bones -->
        ${Object.entries(rcca.causeEffectDetails).map(([category, items]: [string, any]) => {
          if (!items || items.length === 0) return '';
          
          // Define positions and angles for each category
          const categoryPositions: Record<string, any> = {
            'Method': { angle: -60, left: 150, top: 120, labelLeft: 200, labelTop: 100 },
            'People': { angle: -90, left: 100, top: 170, labelLeft: 50, labelTop: 150 },
            'Environment': { angle: -120, left: 150, top: 280, labelLeft: 200, labelTop: 400 },
            'Management': { angle: -60, left: 350, top: 120, labelLeft: 400, labelTop: 100 },
            'Material': { angle: -30, left: 400, top: 120, labelLeft: 450, labelTop: 100 },
            'Machine': { angle: 90, left: 100, top: 250, labelLeft: 50, labelTop: 350 },
            'Measurement': { angle: 60, left: 650, top: 170, labelLeft: 600, labelTop: 150 }
          };
          
          const pos = categoryPositions[category] || { angle: 0, left: 0, top: 0 };
          
          return `
            <!-- Category ${category} -->
            <div style="position: absolute; left: ${pos.labelLeft}px; top: ${pos.labelTop}px; font-weight: bold; font-size: 14px;">
              ${category}
            </div>
            
            <!-- Diagonal Bone -->
            <div style="position: absolute; left: ${pos.left}px; top: ${pos.top}px; width: 2px; height: 100px; background-color: #666; transform: rotate(${pos.angle}deg); transform-origin: left top;"></div>
            
            <!-- Causes along the bone -->
            ${items.map((item: any, index: number) => `
              <div style="position: absolute; left: ${pos.left + (index * 30)}px; top: ${pos.top + (index * 20)}px; padding: 5px 8px; background-color: ${item.isCause ? '#d4edda' : '#f8f9fa'}; border: 1px solid ${item.isCause ? '#28a745' : '#ddd'}; border-radius: 4px; font-size: 12px; max-width: 120px; transform: rotate(${pos.angle}deg); transform-origin: left top;">
                ${item.reason || `Potential Reason ${index + 1}`}
                ${item.isCause ? `
                  <div style="position: absolute; right: -8px; top: -8px; width: 16px; height: 16px; background-color: #28a745; border-radius: 50%; color: white; font-size: 10px; display: flex; align-items: center; justify-content: center;">
                    ✓
                  </div>
                ` : ''}
              </div>
            `).join('')}
          `;
        }).join('')}
      </div>
      
      <!-- Legend -->
      <div style="background-color: #f9fafb; border: 1px solid #d1d5db; border-radius: 4px; padding: 10px; margin-top: 15px; max-width: 300px;">
        <div style="font-weight: bold; margin-bottom: 5px;">Legend:</div>
        <div style="display: flex; align-items: center; margin-bottom: 3px;">
          <div style="width: 12px; height: 12px; background-color: #28a745; border-radius: 50%; margin-right: 5px;"></div>
          <span style="font-size: 11px;">Root Cause</span>
        </div>
        <div style="display: flex; align-items: center;">
          <div style="width: 12px; height: 12px; background-color: #6b7280; border-radius: 50%; margin-right: 5px;"></div>
          <span style="font-size: 11px;">Potential Cause</span>
        </div>
      </div>
    </div>
  </div>
` : ''}

                <!-- Required at Customer Section -->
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

                <!-- Required at Manufacturer Section -->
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

                <!-- Required on Parts In Transit Section -->
                ${rcca.inTransitPreDelivery || rcca.inTransitSorting || rcca.inTransitRework || (rcca.inTransitActions && rcca.inTransitActions.length > 0) ? `
                  <div class="section">
                    <div class="section-title">Required on Parts In Transit</div>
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

                <!-- Actions Required for Permanent Solution Section -->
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

                <!-- Management Approvals Section -->
                <div class="section">
                  <div class="section-title">Management Approvals</div>
                  <div class="section-content">
                    <div class="field">
                      <div class="field-label">Manager QA</div>
                      <div class="field-value">${getEmployeeName(rcca.managerQA || '')}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Head Production</div>
                      <div class="field-value">${getEmployeeName(rcca.headProduction || '')}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Head Quality</div>
                      <div class="field-value">${getEmployeeName(rcca.headQuality || '')}</div>
                    </div>
                  </div>
                </div>

                <!-- Status and Timeline Section -->
                <div class="section">
                  <div class="section-title">Status & Timeline</div>
                  <div class="section-content">
                    <div class="field">
                      <div class="field-label">Current Status</div>
                      <div class="field-value">
                        <span class="status-badge status-${(rcca.status || 'draft').toLowerCase()}">
                          ${rcca.status || 'Draft'}
                        </span>
                      </div>
                    </div>
                    <div class="field">
                      <div class="field-label">Created Date</div>
                      <div class="field-value">${formatDate(rcca.createdAt)}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Last Updated</div>
                      <div class="field-value">${formatDate(rcca.updatedAt)}</div>
                    </div>
                    <div class="field">
                      <div class="field-label">Approved By</div>
                      <div class="field-value">${getEmployeeName(rcca.approvedBy || '')}</div>
                    </div>
                    ${rcca.rejectionReason ? `
                      <div class="field">
                        <div class="field-label" style="color: #dc2626;">Rejection Reason</div>
                        <div class="field-value" style="color: #dc2626; background-color: #fef2f2; padding: 12px; border-radius: 6px; border: 1px solid #fecaca;">
                          ${rcca.rejectionReason}
                        </div>
                      </div>
                    ` : ''}
                  </div>
                </div>

                <!-- Images Section -->
                ${(rcca.beforeImages && rcca.beforeImages.length > 0) || (rcca.afterImages && rcca.afterImages.length > 0) ? `
                  <div class="section" style="grid-column: 1 / -1;">
                    <div class="section-title">Images</div>
                    <div class="section-content">
                      ${rcca.beforeImages && rcca.beforeImages.length > 0 ? `
                        <div style="margin-bottom: 20px;">
                          <h4 style="color: #4169E1; margin-bottom: 10px;">Before Images:</h4>
                          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;">
                            ${rcca.beforeImages.map((img: any, index: number) => `
                              <div style="border: 1px solid #d1d5db; border-radius: 6px; padding: 10px; text-align: center;">
                                <div style="color: #6b7280; font-size: 12px; margin-bottom: 5px;">Before Image ${index + 1}</div>
                                ${img.description ? `<div style="color: #374151; font-size: 12px; margin-top: 5px;">${img.description}</div>` : ''}
                              </div>
                            `).join('')}
                          </div>
                        </div>
                      ` : ''}
                      ${rcca.afterImages && rcca.afterImages.length > 0 ? `
                        <div style="margin-bottom: 20px;">
                          <h4 style="color: #4169E1; margin-bottom: 10px;">After Images:</h4>
                          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 10px;">
                            ${rcca.afterImages.map((img: any, index: number) => `
                              <div style="border: 1px solid #d1d5db; border-radius: 6px; padding: 10px; text-align: center;">
                                <div style="color: #6b7280; font-size: 12px; margin-bottom: 5px;">After Image ${index + 1}</div>
                                ${img.description ? `<div style="color: #374151; font-size: 12px; margin-top: 5px;">${img.description}</div>` : ''}
                              </div>
                            `).join('')}
                          </div>
                        </div>
                      ` : ''}
                    </div>
                  </div>
                ` : ''}
              </div>
            </div>

            <div class="footer">
              Generated on ${new Date().toLocaleString()}
            </div>
          </div>
        </body>
        </html>
      `;

      // Create a new window and print
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
          }, 500);
        };
      }
    } catch (err) {
      console.error('Error generating PDF:', err);
      setError('Failed to generate PDF');
    }
  };

  // Approve handler
  const handleApprove = async (rcca: RCCA) => {
    setApproving(true);
    try {
      await rccaService.approveRCCA(rcca._id || rcca.id, user?.id);
      setRccas(prev => prev.map(item => (item._id === rcca._id ? { ...item, status: 'Approved', approvedBy: user?.id } : item)));
    } catch (err) {
      setError('Failed to approve RCCA');
    } finally {
      setApproving(false);
    }
  };

  // Reject handler
  const handleReject = (rcca: RCCA) => {
    setRejectingRCCA(rcca);
    setRejectReason('');
  };

  const confirmReject = async () => {
    if (!rejectingRCCA || !rejectReason.trim()) return;
    setApproving(true);
    try {
      await rccaService.rejectRCCA(rejectingRCCA._id || rejectingRCCA.id, rejectReason.trim());
      setRccas(prev => prev.map(item => (item._id === rejectingRCCA._id ? { ...item, status: 'Rejected', rejectionReason: rejectReason.trim() } : item)));
      setRejectingRCCA(null);
      setRejectReason('');
    } catch (err) {
      setError('Failed to reject RCCA');
    } finally {
      setApproving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <span className="text-gray-500">Loading RCCAs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with gradient */}
      <div className="rounded-xl p-6 mb-6" style={{ background: 'linear-gradient(90deg, #ede9fe 0%, #a5b4fc 100%)' }}>
        <h2 className="text-2xl font-bold text-gray-900">RCCA Management</h2>
        <p className="text-gray-600">Manage Root Cause Corrective Actions</p>
      </div>

      {/* Search, Filter Button, and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4 mb-4 items-end">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Search by notification number, machine name, problem description, or any other field..."
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center px-4 py-2 rounded-lg font-semibold shadow transition-colors border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-400 ${
              showFilters ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
            }`}
            style={{ minWidth: 120 }}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="ml-2 p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 pt-4 border-t border-gray-200">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
              <select
                value={filters.department}
                onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="">Select department</option>
                <option value="Human Resources">Human Resources</option>
                <option value="Marketing">Marketing</option>
                <option value="Director">Director</option>
                <option value="Operations">Operations</option>
                <option value="Research and Development">Research and Development</option>
                <option value="Production">Production</option>
                <option value="Customer Service">Customer Service</option>
                <option value="Supply Chain">Supply Chain</option>
                <option value="Quality">Quality</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Factory</label>
              <select
                value={filters.factory}
                onChange={(e) => setFilters(prev => ({ ...prev, factory: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="">All</option>
                <option value="DPL 1">DPL 1</option>
                <option value="DPL 2">DPL 2</option>
                <option value="URIL">URIL</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date Range</label>
              <select
                value={filters.dateRange}
                onChange={(e) => setFilters(prev => ({ ...prev, dateRange: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="all">All Time</option>
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Error Category</label>
              <select
                value={filters.errorCategory}
                onChange={e => setFilters(prev => ({ ...prev, errorCategory: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="">All</option>
                {ERROR_CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={filters.status}
                onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="">All Statuses</option>
                <option value="Approved">Approved</option>
                <option value="Submitted">Pending</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Created By</label>
              <input
                type="text"
                value={filters.createdBy}
                onChange={(e) => setFilters(prev => ({ ...prev, createdBy: e.target.value }))}
                placeholder="User ID"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>
        )}
      </div>

      {/* Main RCCA Records Table/List */}
      {!overdueOnly && (
        <div className="bg-white rounded-lg shadow p-4 mt-4 overflow-y-auto" style={{ maxHeight: '320px' }}>
          <table className="min-w-full border border-gray-200 rounded-lg">
            <thead className="sticky top-0 bg-gray-100 z-10">
              <tr className="bg-gray-100">
                <th className="px-4 py-2 text-left">Notification #</th>
                <th className="px-4 py-2 text-left">Equipment</th>
                <th className="px-4 py-2 text-left">Description</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Created At</th>
                <th className="px-4 py-2 text-left">Created By</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {tableRCCAs.length === 0 && !noRCCAsLoaded ? (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-500">
                    {filters.status === 'Draft' ? (
                      <>
                        <p className="text-gray-500">No draft RCCAs found.</p>
                        <p className="text-sm text-gray-400 mt-2">
                          Create a new RCCA to see it listed here.
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="text-gray-500">No RCCAs found matching your criteria.</p>
                        <p className="text-sm text-gray-400 mt-2">
                          Try adjusting your filters.
                        </p>
                      </>
                    )}
                  </td>
                </tr>
              ) : (
                tableRCCAs.map((rcca) => (
                  <tr key={rcca.id} className="border-t border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-1 whitespace-nowrap text-sm">
                      {rcca.notificationNumber || 'N/A'}
                    </td>
                    <td className="px-4 py-1 whitespace-nowrap text-sm">
                      {rcca.sapEquipment || 'N/A'}
                    </td>
                    <td className="px-4 py-1 whitespace-nowrap">
                      <div
                        style={{
                          maxWidth: 320,
                          whiteSpace: 'pre-line',
                          wordBreak: 'break-word',
                          overflowWrap: 'break-word',
                          lineHeight: 1.5,
                          fontSize: '0.95rem',
                          margin: 0,
                          padding: 0
                        }}
                        className={
                          (rcca.problemDescription || rcca.mentionProblem || rcca.description || '').length > 60
                            ? 'text-gray-800'
                            : ''
                        }
                      >
                        {rcca.problemDescription || rcca.mentionProblem || rcca.description || 'N/A'}
                      </div>
                    </td>
                    <td className="px-4 py-1 whitespace-nowrap">
                      <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(rcca.status || 'Draft')}`} style={{ minWidth: 90, textAlign: 'center' }}>
                        {rcca.status || 'Draft'}
                      </span>
                    </td>
                    <td className="px-4 py-1 whitespace-nowrap text-sm">
                      {rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-4 py-1 text-sm">{rcca.createdBy}</td>
                    <td className="px-4 py-1 space-x-2 text-sm">
                      {/* View Button */}
                      <button 
                        onClick={() => setViewingRCCA(rcca)} 
                        title="View" 
                        className="inline-flex items-center p-1 text-blue-600 hover:bg-blue-100 rounded"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      {/* Edit Button */}
                      {canUserEditRCCA(rcca) && (
                        <>
                          <button 
                            onClick={() => onEdit(rcca)} 
                            title="Edit" 
                            className="inline-flex items-center p-1 text-yellow-600 hover:bg-yellow-100 rounded"
                          >
                            <EditIcon className="w-5 h-5" />
                          </button>
                          {/* Delete Button for Draft RCCAs - only for creator */}
                          {rcca.status === 'Draft' && String(rcca.createdBy).trim() === String(user?.id).trim() && (
                            <button
                              onClick={() => handleDelete(rcca)}
                              title="Delete Draft"
                              className="inline-flex items-center p-1 text-red-600 hover:bg-red-100 rounded ml-1"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          )}
                        </>
                      )}
                      {/* Download PDF */}
                      <button 
                        onClick={() => handleDownloadSinglePDF(rcca)} 
                        title="Download PDF" 
                        className="inline-flex items-center p-1 text-gray-700 hover:bg-gray-200 rounded"
                      >
                        <FileText className="w-5 h-5" />
                      </button>
                      {/* Download Excel */}
                      <button 
                        onClick={() => handleDownloadSingleExcel(rcca)} 
                        title="Download Excel" 
                        className="inline-flex items-center p-1 text-green-600 hover:bg-green-100 rounded"
                      >
                        <Download className="w-5 h-5" />
                      </button>
                      {/* Approve/Reject for Admins, Submitted only */}
                      {isAdmin && rcca.status === 'Submitted' && (
                        <>
                          <button
                            onClick={() => handleApprove(rcca)}
                            title="Approve RCCA"
                            className="inline-flex items-center p-1 text-green-600 hover:bg-green-100 rounded ml-1"
                            disabled={approving}
                          >
                            <CheckCircle className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => handleReject(rcca)}
                            title="Reject RCCA"
                            className="inline-flex items-center p-1 text-red-600 hover:bg-red-100 rounded ml-1"
                            disabled={approving}
                          >
                            <XCircle className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        )}


      {/* Delete Confirmation Modal */}
      {deletingRCCA && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Delete RCCA</h3>
            <p className="text-gray-600 mb-4">
              Are you sure you want to delete "{deletingRCCA.title}"? This action cannot be undone.
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for deletion *
              </label>
              <textarea
                value={deleteReason}
                onChange={(e) => setDeleteReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Please provide a reason for deleting this RCCA"
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setDeletingRCCA(null);
                  setDeleteReason('');
                }}
                disabled={deleting}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={!deleteReason.trim() || deleting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View RCCA Modal */}
      {viewingRCCA && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-2">
          <div className="bg-white rounded-lg shadow-2xl w-[98vw] max-h-[95vh] overflow-y-auto">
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
                    <span>Created: {viewingRCCA.createdAt ? new Date(viewingRCCA.createdAt).toLocaleDateString() : 'N/A'}</span>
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
              <RCCADocumentView 
                rcca={viewingRCCA}
                employees={[]} // You can pass employees data if available
                isViewMode={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* Image Viewer Modal */}
      {imageViewer && (
        <ImageViewer 
          images={imageViewer.images} 
          title={imageViewer.title} 
          onClose={() => setImageViewer(null)} 
        />
      )}

      {/* Reject Reason Modal */}
      {rejectingRCCA && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject RCCA</h3>
            <p className="text-gray-600 mb-4">
              Please provide a reason for rejecting "{rejectingRCCA.title}".
            </p>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason for rejection *
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Please provide a reason for rejecting this RCCA"
              />
            </div>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setRejectingRCCA(null);
                  setRejectReason('');
                }}
                disabled={approving}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={confirmReject}
                disabled={!rejectReason.trim() || approving}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {approving ? 'Rejecting...' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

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
    </div>
  );
};

// Image Viewer Component
const ImageViewer: React.FC<{ images: any[]; title: string; onClose: () => void }> = ({ images, title, onClose }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">{title}</h3>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
              <X className="w-6 h-6" />
            </button>
          </div>
          <p className="text-gray-500 text-center">No images available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{title} ({currentIndex + 1}/{images.length})</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="relative">
          <img 
            src={images[currentIndex]?.url} 
            alt={`${title} ${currentIndex + 1}`}
            className="w-full h-auto max-h-[70vh] object-contain rounded"
          />
          
          {images.length > 1 && (
            <>
              <button
                onClick={() => setCurrentIndex(prev => prev > 0 ? prev - 1 : images.length - 1)}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-75 rounded-full p-2 hover:bg-opacity-100"
              >
                <X className="w-4 h-4 rotate-180" />
              </button>
              <button
                onClick={() => setCurrentIndex(prev => prev < images.length - 1 ? prev + 1 : 0)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-75 rounded-full p-2 hover:bg-opacity-100"
              >
                <X className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
        
        {images[currentIndex]?.description && (
          <div className="mt-4 p-3 bg-gray-50 rounded">
            <p className="text-sm text-gray-700">{images[currentIndex].description}</p>
          </div>
        )}
        
        {images.length > 1 && (
          <div className="flex justify-center mt-4 space-x-2">
            {images.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full ${
                  index === currentIndex ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};


export default RCCAList;