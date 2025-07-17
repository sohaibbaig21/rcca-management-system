import React, { useState, useEffect } from 'react';
import { Search, Filter, Edit, Trash2, Download, FileText, Eye } from 'lucide-react';
import { rccaService } from '../services/api';
import * as XLSX from 'xlsx';

interface RCCA {
  _id?: string; // MongoDB document id
  id: string;
  title: string;
  description: string;
  department?: string;
  priority?: string;
  status?: string;
  createdBy?: string;
  createdAt?: string | Date;
  problemStatement?: string;
  immediateActions?: string;
  rootCauseAnalysis?: string;
  correctiveActions?: string;
  preventiveActions?: string;
  verification?: string;
  effectiveness?: string;
  lessons?: string;
  attachments?: string[];
  assignedTo?: string;
  dueDate?: string;
  completedDate?: string;
  reviewedBy?: string;
  approvedBy?: string;
  cost?: number;
  impact?: string;
  riskLevel?: string;
}

interface RCCAListProps {
  onEdit: (rcca: RCCA) => void;
  isAdmin?: boolean;
  onBack?: () => void;
  user?: any;
}

interface Filters {
  search: string;
  department: string;
  priority: string;
  status: string;
  dateRange: string;
  createdBy: string;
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

const RCCAList: React.FC<RCCAListProps> = ({ onEdit, isAdmin = false, onBack, user }) => {
  const [rccas, setRccas] = useState<RCCA[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [deletingRCCA, setDeletingRCCA] = useState<RCCA | null>(null);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [viewingRCCA, setViewingRCCA] = useState<RCCA | null>(null);
  
  const [filters, setFilters] = useState<Filters>({
    search: '',
    department: '',
    priority: '',
    status: '',
    dateRange: 'all',
    createdBy: ''
  });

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
      // Get backend RCCAs
      const backendRCCAs = await rccaService.getRCCAs();
      // Get local drafts and pendings
      const localDrafts = await rccaService.getDrafts();
      const localPendings = await rccaService.getPendingRCCAs();
      // Merge all, deduplicate by id (prefer backend if exists)
      const allRCCAsMap = new Map();
      [...backendRCCAs, ...localDrafts, ...localPendings].forEach(rcca => {
        allRCCAsMap.set(rcca.id, { ...allRCCAsMap.get(rcca.id), ...rcca });
      });
      const allRCCAs = Array.from(allRCCAsMap.values());
      setRccas(allRCCAs);
    } catch (err) {
      setError('Failed to load RCCAs');
      console.error('Error loading RCCAs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter RCCAs based on current filters and user role
  const filteredRCCAs = rccas.filter(rcca => {
    // Admin: can see all RCCAs (Draft, Submitted, Approved, etc.)
    if (isAdmin) {
      // Admin can see all statuses
    } else {
      // Employee: only their own RCCAs
      if (String(rcca.createdBy).trim() !== String(user?.id).trim()) {
        return false;
      }
    }
    const matchesSearch = !filters.search || 
      rcca.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
      rcca.id?.toLowerCase().includes(filters.search.toLowerCase()) ||
      rcca.description?.toLowerCase().includes(filters.search.toLowerCase());
    
    const matchesDepartment = !filters.department || rcca.department === filters.department;
    const matchesPriority = !filters.priority || rcca.priority === filters.priority;
    const matchesStatus = !filters.status || rcca.status === filters.status;
    const matchesCreatedBy = !filters.createdBy || rcca.createdBy?.includes(filters.createdBy);
    
    let matchesDateRange = true;
    if (filters.dateRange !== 'all' && rcca.createdAt) {
      const createdDate = new Date(rcca.createdAt);
      const now = new Date();
      const daysAgo = parseInt(filters.dateRange);
      const cutoffDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
      matchesDateRange = createdDate >= cutoffDate;
    }

    return matchesSearch && matchesDepartment && matchesPriority && matchesStatus && matchesCreatedBy && matchesDateRange;
  });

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
      case 'Critical': return 'bg-red-100 text-red-800';
      case 'High': return 'bg-orange-100 text-orange-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleView = (rcca: RCCA) => {
    setViewingRCCA(rcca);
  };

  const handleDelete = (rcca: RCCA) => {
    setDeletingRCCA(rcca);
    setDeleteReason('');
  };

  const confirmDelete = async () => {
    if (!deletingRCCA || !deleteReason.trim()) return;
    
    try {
      setDeleting(true);
      setError(null);
      
      await rccaService.deleteRCCA(deletingRCCA._id || deletingRCCA.id, deleteReason.trim());
      
      // Remove from local state
      setRccas(prev => prev.filter(rcca => (rcca._id || rcca.id) !== (deletingRCCA._id || deletingRCCA.id)));
      
      // Close modal
      setDeletingRCCA(null);
      setDeleteReason('');
      
      console.log(`RCCA ${(deletingRCCA._id || deletingRCCA.id)} deleted successfully`);
    } catch (err) {
      console.error('Error deleting RCCA:', err);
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
      // Create a comprehensive HTML content for PDF
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>RCCA Report - ${rcca.id}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; line-height: 1.4; }
            .header { background-color: #dc2626; color: white; padding: 15px; text-align: center; margin-bottom: 20px; }
            .section { margin-bottom: 20px; }
            .section-title { background-color: #f3f4f6; padding: 8px; font-weight: bold; border-left: 4px solid #dc2626; }
            .field { margin: 8px 0; }
            .field-label { font-weight: bold; display: inline-block; width: 150px; }
            .field-value { display: inline-block; }
            table { width: 100%; border-collapse: collapse; margin: 10px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #dc2626; color: white; }
            .long-text { white-space: pre-wrap; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Root Cause Corrective Action Report</h1>
            <h2>${rcca.title}</h2>
            <p>RCCA ID: ${rcca.id}</p>
          </div>

          <div class="section">
            <div class="section-title">Basic Information</div>
            <table>
              <tr><th>Field</th><th>Value</th></tr>
              <tr><td>Department</td><td>${rcca.department || 'N/A'}</td></tr>
              <tr><td>Priority</td><td>${rcca.priority || 'N/A'}</td></tr>
              <tr><td>Status</td><td>${rcca.status || 'N/A'}</td></tr>
              <tr><td>Created By</td><td>${rcca.createdBy || 'N/A'}</td></tr>
              <tr><td>Created Date</td><td>${rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : 'N/A'}</td></tr>
              <tr><td>Assigned To</td><td>${rcca.assignedTo || 'N/A'}</td></tr>
              <tr><td>Due Date</td><td>${rcca.dueDate || 'N/A'}</td></tr>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Problem Analysis</div>
            <table>
              <tr><th>Field</th><th>Description</th></tr>
              <tr><td>Problem Statement</td><td class="long-text">${rcca.problemStatement || 'N/A'}</td></tr>
              <tr><td>Immediate Actions</td><td class="long-text">${rcca.immediateActions || 'N/A'}</td></tr>
              <tr><td>Root Cause Analysis</td><td class="long-text">${rcca.rootCauseAnalysis || 'N/A'}</td></tr>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Actions & Verification</div>
            <table>
              <tr><th>Field</th><th>Description</th></tr>
              <tr><td>Corrective Actions</td><td class="long-text">${rcca.correctiveActions || 'N/A'}</td></tr>
              <tr><td>Preventive Actions</td><td class="long-text">${rcca.preventiveActions || 'N/A'}</td></tr>
              <tr><td>Verification</td><td class="long-text">${rcca.verification || 'N/A'}</td></tr>
              <tr><td>Effectiveness</td><td class="long-text">${rcca.effectiveness || 'N/A'}</td></tr>
              <tr><td>Lessons Learned</td><td class="long-text">${rcca.lessons || 'N/A'}</td></tr>
            </table>
          </div>

          <div class="section">
            <div class="section-title">Additional Information</div>
            <table>
              <tr><th>Field</th><th>Value</th></tr>
              <tr><td>Completed Date</td><td>${rcca.completedDate || 'N/A'}</td></tr>
              <tr><td>Reviewed By</td><td>${rcca.reviewedBy || 'N/A'}</td></tr>
              <tr><td>Approved By</td><td>${rcca.approvedBy || 'N/A'}</td></tr>
              <tr><td>Cost</td><td>${rcca.cost ? `$${rcca.cost.toLocaleString()}` : 'N/A'}</td></tr>
              <tr><td>Impact</td><td>${rcca.impact || 'N/A'}</td></tr>
              <tr><td>Risk Level</td><td>${rcca.riskLevel || 'N/A'}</td></tr>
              <tr><td>Attachments</td><td>${rcca.attachments?.join(', ') || 'None'}</td></tr>
            </table>
          </div>

          <div style="margin-top: 30px; text-align: center; color: #666; font-size: 12px;">
            Generated on ${new Date().toLocaleString()}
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <span className="text-gray-500">Loading RCCAs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">RCCA Management</h2>
          <p className="text-gray-600">Manage Root Cause Corrective Actions</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
              showFilters ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
          {onBack && (
            <button
              onClick={onBack}
              className="ml-2 px-4 py-2 rounded-lg bg-gray-200 text-gray-700 hover:bg-gray-300 font-semibold"
            >
              Back
            </button>
          )}
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* No RCCAs loaded at all (API/network issue) */}
      {noRCCAsLoaded && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg">
          <p>No RCCAs could be loaded from the server.</p>
          <p className="text-sm mt-1">Possible reasons: Backend/API is down, network issue, or no RCCAs exist in the system yet.</p>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex flex-col lg:flex-row gap-4 mb-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Search by problem, ID, or description..."
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>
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
                <option value="">All Departments</option>
                <option value="Production">Production</option>
                <option value="Quality">Quality</option>
                <option value="Maintenance">Maintenance</option>
                <option value="Safety">Safety</option>
                <option value="Engineering">Engineering</option>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
              <select
                value={filters.priority}
                onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
              >
                <option value="">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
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
                <option value="Draft">Draft</option>
                <option value="Submitted">Submitted</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
                <option value="Deleted">Deleted</option>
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

      {/* RCCA List */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {successMessage && (
          <div className="bg-green-100 text-green-800 px-4 py-2 text-center font-semibold">
            {successMessage}
          </div>
        )}
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">
            RCCAs ({filteredRCCAs.length})
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  RCCA Details
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRCCAs.map((rcca) => (
                <tr key={rcca.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{rcca.title}</div>
                      <div className="text-sm text-gray-500">ID: {rcca.id}</div>
                      <div className="text-sm text-gray-500">{rcca.department}</div>
                    </div>
                  </td>
                  <td className={`px-6 py-4 ${rcca.status === 'Approved' ? 'text-green-700 font-bold' : ''}`}>
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(rcca.status || '')}`}>
                      {rcca.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(rcca.priority || '')}`}>
                      {rcca.priority}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    <div>{rcca.createdAt ? new Date(rcca.createdAt).toLocaleDateString() : 'N/A'}</div>
                    <div>by {rcca.createdBy}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleView(rcca)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      {(!isAdmin && rcca.status === 'Draft') && (
                        <button
                          onClick={() => onEdit(rcca)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                      )}
                      {isAdmin && (rcca.status === 'Submitted' || rcca.status === 'Approved') && (
                        <>
                          <button
                            onClick={async () => {
                              try {
                                await rccaService.approveRCCA({ ...rcca, status: 'Approved' });
                                setSuccessMessage('RCCA has been approved');
                                await loadRCCAs(); // Refresh the list
                                setTimeout(() => setSuccessMessage(null), 2000);
                              } catch (error) {
                                setError('Failed to approve RCCA');
                              }
                            }}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            title="Approve"
                          >
                            Approve
                          </button>
                          <button
                            onClick={async () => {
                              try {
                                await rccaService.deleteRCCA(rcca._id || rcca.id, 'Rejected by admin');
                                setSuccessMessage('RCCA has been rejected');
                                await loadRCCAs(); // Refresh the list
                                setTimeout(() => setSuccessMessage(null), 2000);
                              } catch (error) {
                                setError('Failed to reject RCCA');
                              }
                            }}
                            className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                            title="Reject"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {isAdmin && (
                        <button
                          onClick={() => handleDelete(rcca)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDownloadSingleExcel(rcca)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Download Excel"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDownloadSinglePDF(rcca)}
                        className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Download PDF"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredRCCAs.length === 0 && !noRCCAsLoaded && (
          <div className="text-center py-12">
            <p className="text-gray-500">No RCCAs found matching your criteria.</p>
            <p className="text-sm text-gray-400 mt-2">Try adjusting your filters, or check if you are logged in with the correct user.</p>
          </div>
        )}
      </div>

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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">View RCCA: {viewingRCCA.title}</h3>
              <button
                onClick={() => setViewingRCCA(null)}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                ×
              </button>
            </div>
            <div className="space-y-4">
              {Object.entries(viewingRCCA).map(([key, value]) => (
                <div key={key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{key}</label>
                  <div className="text-sm text-gray-900">{renderFieldValue(value)}</div>
                </div>
              ))}
              <div className="flex justify-end pt-4 border-t border-gray-200">
                <button
                  onClick={() => setViewingRCCA(null)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RCCAList;