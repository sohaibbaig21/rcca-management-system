import React, { useState, useMemo } from 'react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { BarChart3, X, Users, Factory } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  ArcElement,
  Title,
  ChartTooltip,
  Legend,
  ChartDataLabels,
  CategoryScale,
  LinearScale,
  BarElement
);

interface RCCA {
  _id?: string;
  id: string;
  status: string;
  createdAt: string;
  createdBy: string;
  approvedBy?: string;
  department?: string;
  factoryName?: string;
  errorCategory?: string;
  notificationNumber?: string;
  problemStatement?: string;
  mentionProblem?: string;
  description?: string;
  rejectionReason?: string;
}

interface RCCAChartsProps {
  rccas: RCCA[];
  pendingRCCAs: RCCA[];
  title: string;
  type: 'total-approved' | 'drafts' | 'approved' | 'pending-approval' | 'rejected';
  onClose: () => void;
}

const RCCACharts: React.FC<RCCAChartsProps> = ({ rccas, pendingRCCAs, title, type, onClose }) => {
  const [selectedFactory, setSelectedFactory] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const entriesPerPage = 10; // Show 10 entries per page

  // Reset to first page when factory filter changes
  React.useEffect(() => {
    setCurrentPage(1);
  }, [selectedFactory]);

  // Get all RCCAs based on type
  const getFilteredRCCAs = useMemo(() => {
    let filteredRCCAs: RCCA[] = [];
    
    console.log('Chart filtering - Type:', type);
    console.log('Chart filtering - Total RCCAs:', rccas.length);
    console.log('Chart filtering - Pending RCCAs:', pendingRCCAs.length);
    console.log('Chart filtering - Sample RCCAs:', rccas.slice(0, 2));
    console.log('Chart filtering - Sample Pending RCCAs:', pendingRCCAs.slice(0, 2));
    
    switch (type) {
      case 'total-approved':
        // For total approved, show all RCCAs (both approved and pending)
        filteredRCCAs = [...rccas, ...pendingRCCAs];
        console.log('Total approved - All RCCAs:', filteredRCCAs.length);
        break;
      case 'drafts':
        // For drafts, show only draft status RCCAs from both collections
        const draftRccas = rccas.filter(r => r.status === 'Draft');
        const draftPending = pendingRCCAs.filter(r => r.status === 'Draft');
        filteredRCCAs = [...draftRccas, ...draftPending];
        console.log('Drafts - Draft RCCAs:', draftRccas.length, 'Draft Pending:', draftPending.length);
        console.log('Drafts - Sample draft RCCAs:', draftRccas.slice(0, 2));
        console.log('Drafts - Sample draft Pending RCCAs:', draftPending.slice(0, 2));
        break;
      case 'approved':
        // For approved, show only approved status RCCAs that were approved by admin and exclude specific users
        filteredRCCAs = rccas.filter(r => r.status === 'Approved' && r.approvedBy && !['c005', 'c010'].includes(r.createdBy));
        console.log('Approved - Approved RCCAs by admin (excluding c005, c010):', filteredRCCAs.length);
        break;
      case 'pending-approval':
        // For pending approval, show all pending RCCAs (not just Submitted)
        // Include RCCAs with status: Submitted, Pending, Under Review, etc.
        filteredRCCAs = pendingRCCAs.filter(r => {
          const status = r.status?.toLowerCase() || '';
          return status === 'submitted' || 
                 status === 'pending' || 
               
                 status === 'pending approval' ||
                 status === 'awaiting approval';
        });
        console.log('Pending approval - All pending RCCAs:', filteredRCCAs.length);
        console.log('Pending approval - Status breakdown:', 
          filteredRCCAs.reduce((acc, r) => {
            acc[r.status || 'Unknown'] = (acc[r.status || 'Unknown'] || 0) + 1;
            return acc;
          }, {} as {[key: string]: number})
        );
        break;
      case 'rejected':
        // For rejected, show only rejected status RCCAs
        filteredRCCAs = rccas.filter(r => r.status === 'Rejected');
        console.log('Rejected - Rejected RCCAs:', filteredRCCAs.length);
        break;
    }
    
    // Apply factory filter
    if (selectedFactory !== 'All') {
      const beforeFilter = filteredRCCAs.length;
      filteredRCCAs = filteredRCCAs.filter(r => r.factoryName === selectedFactory);
      console.log('Factory filter - Before:', beforeFilter, 'After:', filteredRCCAs.length, 'Factory:', selectedFactory);
    }
    
    console.log('Final filtered RCCAs:', filteredRCCAs.length);
    return filteredRCCAs;
  }, [rccas, pendingRCCAs, type, selectedFactory]);

  // Get unique factories
  const factories = useMemo(() => {
    const allFactories = new Set<string>();
    [...rccas, ...pendingRCCAs].forEach(r => {
      if (r.factoryName) allFactories.add(r.factoryName);
    });
    return Array.from(allFactories);
  }, [rccas, pendingRCCAs]);

  // Status distribution chart data
  const statusChartData = useMemo(() => {
    const statusCounts: { [key: string]: number } = {};
    
    getFilteredRCCAs.forEach(rcca => {
      let status = rcca.status || 'Unknown';
      // Skip "Deleted" status for Total RCCAs
      if (type === 'total-approved' && status === 'Deleted') {
        return;
      }
      // Normalize pending statuses for display
      const statusLower = status.toLowerCase();
      if (statusLower === 'submitted' || 
          statusLower === 'pending' || 
          statusLower === 'under review' || 
          statusLower === 'pending approval' ||
          statusLower === 'awaiting approval' ||
          statusLower === 'review pending') {
        status = 'Pending Approval';
      }
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    const colors = [
      '#10B981', // Green for Approved
      '#F59E0B', // Yellow for Pending Approval
      '#EF4444', // Red for Rejected
      '#3B82F6', // Blue for Draft
      '#8B5CF6', // Purple for other
      '#06B6D4', // Cyan
      '#F97316', // Orange
      '#EC4899'  // Pink
    ];

    return {
      labels: Object.keys(statusCounts),
      datasets: [{
        data: Object.values(statusCounts),
        backgroundColor: Object.keys(statusCounts).map((status, index) => {
          // Map specific statuses to specific colors
          if (status === 'Pending Approval') return '#F59E0B'; // Yellow
          if (status === 'Rejected') return '#EF4444'; // Red
          if (status === 'Approved') return '#10B981'; // Green
          if (status === 'Draft') return '#3B82F6'; // Blue
          // For other statuses, use the color array
          return colors[index % colors.length];
        }),
        borderColor: Object.keys(statusCounts).map((status, index) => {
          // Map specific statuses to specific colors
          if (status === 'Pending Approval') return '#F59E0B'; // Yellow
          if (status === 'Rejected') return '#EF4444'; // Red
          if (status === 'Approved') return '#10B981'; // Green
          if (status === 'Draft') return '#3B82F6'; // Blue
          // For other statuses, use the color array
          return colors[index % colors.length];
        }),
        borderWidth: 2,
        hoverBorderWidth: 3,
      }]
    };
  }, [getFilteredRCCAs, type]);

  // Factory distribution chart data
  const factoryChartData = useMemo(() => {
    const factoryCounts: { [key: string]: number } = {};
    
    getFilteredRCCAs.forEach(rcca => {
      const factory = rcca.factoryName || 'Unknown Factory';
      // Skip "Unknown Factory" entries
      if (factory === 'Unknown Factory') {
        return;
      }
      factoryCounts[factory] = (factoryCounts[factory] || 0) + 1;
    });

    const colors = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6'];

    return {
      labels: Object.keys(factoryCounts),
      datasets: [{
        label: 'RCCAs by Factory',
        data: Object.values(factoryCounts),
        backgroundColor: Object.keys(factoryCounts).map((_, index) => colors[index % colors.length]),
        borderColor: Object.keys(factoryCounts).map((_, index) => colors[index % colors.length]),
        borderWidth: 2,
      }]
    };
  }, [getFilteredRCCAs]);

  // Employee ID to name mapping
  const employeeNameMap: { [key: string]: string } = {
    'c001': 'Sohaib',
    'c002': 'Farjad',
    'c003': 'Aqsa',
    'c004': 'Laraib',
    'c005': 'Zeeshan',
    'c006': 'Anas',
    'c007': 'Kamran',
    'c008': 'Muneeb',
    'c009': 'Ayesha',
    'c010': 'Ahsan'
  };

  // Rejected RCCAs comprehensive bar chart data (for rejected RCCAs)
  const rejectedRCCAsBarData = useMemo(() => {
    if (type !== 'rejected') return null;

    // Group rejected RCCAs by employee only to get different bar heights
    const rejectedByEmployee: { [key: string]: number } = {};
    const rejectedDetails: { [key: string]: { 
      employee: string; 
      factories: string[];
      errorCategory: string; // Changed to single error category
      rccaIds: string[];
      rejectionReasons: string[];
      rccaCount: number;
    } } = {};
    
    getFilteredRCCAs.forEach((rcca) => {
      const employee = rcca.createdBy || 'c042';
      const factory = rcca.factoryName || 'DPL 2';
      const errorCategory = rcca.errorCategory || 'Production';
      
      // Group by employee only
      const employeeKey = employee;
      
      // Count rejected RCCAs by employee
      rejectedByEmployee[employeeKey] = (rejectedByEmployee[employeeKey] || 0) + 1;
      
      // Track details for each employee
      if (!rejectedDetails[employeeKey]) {
        rejectedDetails[employeeKey] = {
          employee: employee,
          factories: [factory],
          errorCategory: errorCategory, // Store only the first error category
          rccaIds: [rcca.id || rcca._id || 'Unknown'],
          rejectionReasons: [rcca.rejectionReason || 'No reason provided'],
          rccaCount: 1
        };
      } else {
        // Update the details
        rejectedDetails[employeeKey].rccaCount += 1;
        rejectedDetails[employeeKey].rccaIds.push(rcca.id || rcca._id || 'Unknown');
        if (rcca.rejectionReason) {
          rejectedDetails[employeeKey].rejectionReasons.push(rcca.rejectionReason);
        }
        if (!rejectedDetails[employeeKey].factories.includes(factory)) {
          rejectedDetails[employeeKey].factories.push(factory);
        }
        // Keep only the first error category encountered for this employee
        // No need to add multiple error categories
      }
    });

    console.log('Rejected RCCAs - Grouped by employee:', rejectedByEmployee);
    console.log('Rejected RCCAs - Details:', rejectedDetails);

    // Sort by number of rejected RCCAs (most rejected first)
    const sortedKeys = Object.keys(rejectedByEmployee).sort((a, b) => 
      rejectedByEmployee[b] - rejectedByEmployee[a]
    );

    console.log('Rejected RCCAs - Sorted keys:', sortedKeys);

    // Red color palette for rejected RCCAs
    const redColors = [
      '#DC2626', // Red-600
      '#B91C1C', // Red-700
      '#991B1B', // Red-800
      '#7F1D1D', // Red-900
      '#EF4444', // Red-500
      '#F87171', // Red-400
      '#960018', // Carmine red
      '#DC143C', // Crimson red
      '#FA8072', // Salmon red
      '#65000B'  // Rosewood red
    ];

    return {
      labels: sortedKeys.map(key => employeeNameMap[key] || key),
      datasets: [{
        label: 'Rejected RCCAs',
        data: sortedKeys.map(key => rejectedByEmployee[key]),
        backgroundColor: sortedKeys.map((_, index) => redColors[index % redColors.length]),
        borderColor: sortedKeys.map((_, index) => redColors[index % redColors.length]),
        borderWidth: 2,
        borderRadius: 4,
        borderSkipped: false,
      }],
      details: rejectedDetails,
      totalPages: 1, // No pagination for rejected RCCAs
      totalEntries: sortedKeys.length
    };
  }, [getFilteredRCCAs, type]);

  // Draft factory and timeline data (for drafts)
  const draftFactoryTimelineData = useMemo(() => {
    if (type !== 'drafts') return null;

    // Group drafts by factory, employee, and creation date (month)
    const draftsByFactoryEmployeeAndMonth: { [key: string]: number } = {};
    const draftDetails: { [key: string]: { employee: string; daysSinceCreation: number } } = {};
    
    getFilteredRCCAs.forEach(rcca => {
      const factory = rcca.factoryName || 'Unknown Factory';
      const employee = rcca.createdBy || 'Unknown Employee';
      const createdAt = new Date(rcca.createdAt);
      const monthKey = `${createdAt.getFullYear()}-${String(createdAt.getMonth() + 1).padStart(2, '0')}`;
      
      // Calculate days since creation
      const now = new Date();
      const daysSinceCreation = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
      
      const factoryEmployeeMonthKey = `${factory} - ${employee} - ${monthKey}`;
      draftsByFactoryEmployeeAndMonth[factoryEmployeeMonthKey] = (draftsByFactoryEmployeeAndMonth[factoryEmployeeMonthKey] || 0) + 1;
      
      // Store details for tooltip
      if (!draftDetails[factoryEmployeeMonthKey]) {
        draftDetails[factoryEmployeeMonthKey] = {
          employee: employee,
          daysSinceCreation: daysSinceCreation
        };
      }
    });

    // Orange color palette as requested
    const orangeColors = [
      '#FF8C00', // Dark Orange
      '#CC5500', // Burnt Orange
      '#F28500', // Tangerine
      '#B7410E', // Rust
      '#FFBF00', // Amber
      '#FF7518', // Pumpkin
      '#B87333', // Copper
      '#FF7F50'  // Coral
    ];

    const sortedLabels = Object.keys(draftsByFactoryEmployeeAndMonth).sort();
    const startIndex = (currentPage - 1) * entriesPerPage;
    const endIndex = startIndex + entriesPerPage;
    const paginatedLabels = sortedLabels.slice(startIndex, endIndex);

    return {
      labels: paginatedLabels,
      datasets: [{
        label: 'Drafts by Factory, Employee and Month',
        data: paginatedLabels.map(key => draftsByFactoryEmployeeAndMonth[key]),
        backgroundColor: paginatedLabels.map((_, index) => orangeColors[index % orangeColors.length]),
        borderColor: paginatedLabels.map((_, index) => orangeColors[index % orangeColors.length]),
        borderWidth: 2,
      }],
      details: draftDetails,
      totalPages: Math.ceil(sortedLabels.length / entriesPerPage),
      totalEntries: sortedLabels.length
    };
  }, [getFilteredRCCAs, type, currentPage]);

  // Approved factory and employee data (for approved RCCAs)
  const approvedFactoryEmployeeData = useMemo(() => {
    if (type !== 'approved') return null;

    // Group approved RCCAs by factory and employee
    const approvedByFactoryEmployee: { [key: string]: number } = {};
    const approvedDetails: { [key: string]: { employee: string; factory: string } } = {};
    
    getFilteredRCCAs.forEach(rcca => {
      const factory = rcca.factoryName || 'Unknown Factory';
      const employee = rcca.createdBy || 'Unknown Employee';
      
      const factoryEmployeeKey = `${factory} - ${employee}`;
      approvedByFactoryEmployee[factoryEmployeeKey] = (approvedByFactoryEmployee[factoryEmployeeKey] || 0) + 1;
      
      // Store details for tooltip
      if (!approvedDetails[factoryEmployeeKey]) {
        approvedDetails[factoryEmployeeKey] = {
          employee: employee,
          factory: factory
        };
      }
    });

    // Purple color palette for approved RCCAs
    const purpleColors = [
      '#8B5CF6', // Purple
      '#7C3AED', // Violet
      '#6D28D9', // Purple
      '#5B21B6', // Purple
      '#4C1D95', // Purple
      '#7C2D12', // Purple
      '#581C87', // Purple
      '#3B0764'  // Purple
    ];

    const sortedLabels = Object.keys(approvedByFactoryEmployee).sort();
    const startIndex = (currentPage - 1) * entriesPerPage;
    const endIndex = startIndex + entriesPerPage;
    const paginatedLabels = sortedLabels.slice(startIndex, endIndex);

    return {
      labels: paginatedLabels,
      datasets: [{
        label: 'Approved RCCAs by Factory and Employee',
        data: paginatedLabels.map(key => approvedByFactoryEmployee[key]),
        backgroundColor: paginatedLabels.map((_, index) => purpleColors[index % purpleColors.length]),
        borderColor: paginatedLabels.map((_, index) => purpleColors[index % purpleColors.length]),
        borderWidth: 2,
      }],
      details: approvedDetails,
      totalPages: Math.ceil(sortedLabels.length / entriesPerPage),
      totalEntries: sortedLabels.length
    };
  }, [getFilteredRCCAs, type, currentPage]);

  // Pending RCCAs horizontal bar chart data (for pending-approval)
  const pendingRCCAsHorizontalData = useMemo(() => {
    if (type !== 'pending-approval') return null;

    console.log('Pending RCCAs - Total filtered RCCAs:', getFilteredRCCAs.length);
    console.log('Pending RCCAs - Sample data:', getFilteredRCCAs.slice(0, 3));
    console.log('Pending RCCAs - All statuses found:', 
      [...new Set(getFilteredRCCAs.map(r => r.status))].sort()
    );

    // Employee ID to name mapping
    const employeeNameMap: { [key: string]: string } = {
      'c001': 'Sohaib',
      'c002': 'Farjad',
      'c003': 'Aqsa',
      'c004': 'Laraib',
      'c005': 'Zeeshan',
      'c006': 'Anas',
      'c007': 'Kamran',
      'c008': 'Muneeb',
      'c009': 'Ayesha',
      'c010': 'Ahsan'
    };

    // Group pending RCCAs by employee
    const pendingByEmployee: { [key: string]: number } = {};
    const employeeDetails: { [key: string]: { 
      employee: string; 
      employeeName: string;
      factory: string; 
      rccaIds: string[];
      statusBreakdown: { [status: string]: number };
      avgPendingDays: number;
      maxPendingDays: number;
      totalPendingDays: number;
      rccaCount: number;
    } } = {};
    
    getFilteredRCCAs.forEach((rcca) => {
      const employee = rcca.createdBy || 'Unknown Employee';
      const employeeName = employeeNameMap[employee] || employee;
      const factory = rcca.factoryName || 'Unknown Factory';
      const createdAt = new Date(rcca.createdAt);
      
      // Calculate days since creation (pending duration)
      const now = new Date();
      const pendingDays = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
      
      // Count pending RCCAs by employee
      pendingByEmployee[employee] = (pendingByEmployee[employee] || 0) + 1;
      
      // Track details for each employee
      if (!employeeDetails[employee]) {
        employeeDetails[employee] = {
          employee: employee,
          employeeName: employeeName,
          factory: factory,
          rccaIds: [rcca.id || rcca._id || 'Unknown'],
          statusBreakdown: { [rcca.status || 'Unknown']: 1 },
          avgPendingDays: pendingDays,
          maxPendingDays: pendingDays,
          totalPendingDays: pendingDays,
          rccaCount: 1
        };
      } else {
        // Update the details
        employeeDetails[employee].rccaCount += 1;
        employeeDetails[employee].rccaIds.push(rcca.id || rcca._id || 'Unknown');
        employeeDetails[employee].totalPendingDays += pendingDays;
        employeeDetails[employee].avgPendingDays = Math.round(employeeDetails[employee].totalPendingDays / employeeDetails[employee].rccaCount);
        employeeDetails[employee].maxPendingDays = Math.max(employeeDetails[employee].maxPendingDays, pendingDays);
        
        // Update status breakdown
        const status = rcca.status || 'Unknown';
        employeeDetails[employee].statusBreakdown[status] = (employeeDetails[employee].statusBreakdown[status] || 0) + 1;
      }
    });

    console.log('Pending RCCAs - Grouped by employee:', pendingByEmployee);
    console.log('Pending RCCAs - Employee details:', employeeDetails);

    // Sort by number of pending RCCAs (most pending first)
    const sortedEmployees = Object.keys(pendingByEmployee).sort((a, b) => 
      pendingByEmployee[b] - pendingByEmployee[a]
    );

    console.log('Pending RCCAs - Sorted employees:', sortedEmployees);

    // Color palette for horizontal bars
    const horizontalBarColors = [
      '#F59E0B', // Amber
      '#D97706', // Dark Amber
      '#FBBF24', // Light Amber
      '#FCD34D', // Lighter Amber
      '#FDE68A', // Very Light Amber
      '#FEF3C7', // Lightest Amber
      '#F59E0B', // Amber
      '#D97706', // Dark Amber
      '#92400E', // Darker Amber
      '#78350F'  // Darkest Amber
    ];

    return {
      labels: sortedEmployees.map(employee => employeeNameMap[employee] || employee),
      datasets: [{
        label: 'Pending RCCAs',
        data: sortedEmployees.map(employee => pendingByEmployee[employee]),
        backgroundColor: sortedEmployees.map((_, index) => horizontalBarColors[index % horizontalBarColors.length]),
        borderColor: sortedEmployees.map((_, index) => horizontalBarColors[index % horizontalBarColors.length]),
        borderWidth: 2,
        borderRadius: 4,
        borderSkipped: false,
      }],
      details: employeeDetails,
      totalPages: 1, // No pagination for pending approval
      totalEntries: sortedEmployees.length
    };
  }, [getFilteredRCCAs, type, currentPage]);



  // Chart options
  const donutChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 20,
          usePointStyle: true,
          font: { size: 12, weight: 'bold' as const }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#ffffff',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      },
      datalabels: {
        display: true,
        color: '#ffffff',
        font: { weight: 'bold' as const, size: 12 },
        formatter: (value: any, context: any) => {
          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
          const percentage = ((value / total) * 100).toFixed(1);
          return `${value}\n(${percentage}%)`;
        }
      } as any
    }
  };

  // Bar chart options
  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#ffffff',
        bodyColor: '#ffffff',
        borderColor: '#ffffff',
        borderWidth: 1,
        cornerRadius: 8,
        callbacks: {
          title: (context: any) => {
            const label = context[0].label || '';
            const parts = label.split(' - ');
            if (parts.length >= 3) {
              const factory = parts[0];
              const employee = parts[1];
              const month = parts[2];
              return `${factory} - ${month}`;
            }
            return label;
          },
          label: (context: any) => {
            const label = context.label || '';
            const value = context.parsed.y;
            const parts = label.split(' - ');
            if (parts.length >= 3) {
              const employee = parts[1];
              const details = draftFactoryTimelineData?.details?.[label];
              if (details) {
                const daysText = details.daysSinceCreation === 0 ? 'Today' : 
                                details.daysSinceCreation === 1 ? '1 day ago' : 
                                `${details.daysSinceCreation} days ago`;
                return [
                  `Employee: ${employee}`,
                  `Drafts: ${value}`,
                  `Created: ${daysText}`
                ];
              }
            }
            return `${label}: ${value} drafts`;
          }
        }
      },
      datalabels: {
        display: true,
        color: '#ffffff',
        font: { weight: 'bold' as const, size: 14 },
        anchor: 'end' as const,
        align: 'top' as const,
        offset: 4,
        formatter: (value: any) => {
          return value;
        }
      } as any
    },
    scales: {
      x: {
        ticks: {
          font: { size: 12, weight: 'bold' as const },
          color: '#374151'
        },
        grid: {
          display: false
        }
      },
      y: {
        beginAtZero: true,
        stepSize: 1,
        ticks: {
          font: { size: 12, weight: 'bold' as const },
          color: '#374151',
          stepSize: 1
        },
        grid: {
          color: '#E5E7EB'
        }
      }
    }
  };

  const getChartTitle = () => {
    switch (type) {
      case 'total-approved':
        return '';
      case 'drafts':
        return '';
      case 'approved':
        return '';
      case 'pending-approval':
        return '';
      case 'rejected':
        return 'Rejected RCCAs Distribution';
      default:
        return '';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-0">
      <div className="bg-white w-full h-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className={`bg-gradient-to-r text-white p-6 flex items-center justify-between ${
          type === 'total-approved' 
            ? 'from-green-500 to-green-700' 
            : type === 'approved'
            ? 'from-purple-500 to-purple-700'
            : type === 'pending-approval'
            ? 'from-yellow-500 to-yellow-700'
            : type === 'rejected'
            ? 'from-red-500 to-red-700'
            : 'from-orange-500 to-orange-700'
        }`}>
          <div className="flex items-center gap-3">
            <BarChart3 className="w-8 h-8" />
            <div>
              <h2 className="text-2xl font-bold">{title} - Charts</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors p-2"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Controls */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-wrap items-center gap-4">
            {/* Factory Filter */}
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">Factory:</label>
              <select
                value={selectedFactory}
                onChange={(e) => setSelectedFactory(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              >
                <option value="All">All Factories</option>
                {factories.map(factory => (
                  <option key={factory} value={factory}>{factory}</option>
                ))}
              </select>
            </div>

            {/* Pagination Controls - Moved to controls section */}
            {((type === 'drafts' && draftFactoryTimelineData?.totalPages && draftFactoryTimelineData.totalPages > 1) || 
              (type === 'approved' && approvedFactoryEmployeeData?.totalPages && approvedFactoryEmployeeData.totalPages > 1) ||
              (type === 'pending-approval' && pendingRCCAsHorizontalData?.totalPages && pendingRCCAsHorizontalData.totalPages > 1)) && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <span className="text-xs text-gray-600 font-medium">
                  {currentPage} / {
                    type === 'drafts' ? draftFactoryTimelineData?.totalPages || 1 : 
                    type === 'approved' ? approvedFactoryEmployeeData?.totalPages || 1 :
                    type === 'pending-approval' ? pendingRCCAsHorizontalData?.totalPages || 1 : 1
                  }
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(
                    type === 'drafts' ? draftFactoryTimelineData?.totalPages || 1 : 
                    type === 'approved' ? approvedFactoryEmployeeData?.totalPages || 1 :
                    type === 'pending-approval' ? pendingRCCAsHorizontalData?.totalPages || 1 : 1, 
                    prev + 1
                  ))}
                  disabled={currentPage === (
                    type === 'drafts' ? draftFactoryTimelineData?.totalPages || 1 : 
                    type === 'approved' ? approvedFactoryEmployeeData?.totalPages || 1 :
                    type === 'pending-approval' ? pendingRCCAsHorizontalData?.totalPages || 1 : 1
                  )}
                  className="px-2 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            )}

            {/* Stats */}
            <div className="ml-auto flex items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                Total: {getFilteredRCCAs.length}
              </span>
              {factories.length > 0 && (
                <span className="flex items-center gap-1">
                  <Factory className="w-4 h-4" />
                  Factories: {factories.length}
                </span>
              )}
            </div>
          </div>
        </div>

                 {/* Chart Content */}
         <div className="p-6 overflow-y-auto" style={{ height: 'calc(100vh - 200px)' }}>
           <div className="mb-4">
             <h3 className="text-lg font-semibold text-gray-900 mb-2">{getChartTitle()}</h3>
           </div>
           
           {getFilteredRCCAs.length > 0 ? (
             <div className={type === 'drafts' || type === 'approved' || type === 'pending-approval' || type === 'rejected' ? 'w-full' : 'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
               {/* Status Distribution - Show for all types except drafts, approved, pending-approval, and rejected */}
               {type !== 'drafts' && type !== 'approved' && type !== 'pending-approval' && type !== 'rejected' && (
                 <div className="bg-gray-50 rounded-lg p-4">
                   <h4 className="text-md font-semibold text-gray-900 mb-4 text-center">Status Distribution</h4>
                   <div style={{ height: '350px', minHeight: '350px' }}>
                     <Doughnut data={statusChartData} options={donutChartOptions} plugins={[ChartDataLabels]} />
                   </div>
                 </div>
               )}

               {/* Factory Distribution - Show for all types except drafts, approved, pending-approval, and rejected */}
               {type !== 'drafts' && type !== 'approved' && type !== 'pending-approval' && type !== 'rejected' && (
                 <div className="bg-gray-50 rounded-lg p-4">
                   <h4 className="text-md font-semibold text-gray-900 mb-4 text-center">Factory Distribution</h4>
                   <div style={{ height: '350px', minHeight: '350px' }}>
                     <Doughnut data={factoryChartData} options={donutChartOptions} plugins={[ChartDataLabels]} />
                   </div>
                 </div>
               )}

                               {/* Draft Factory and Timeline (for drafts only) - Full Screen Bar Chart */}
                {type === 'drafts' && draftFactoryTimelineData && (
                  <div className="bg-gray-50 rounded-lg p-4 w-full">
                    <h4 className="text-md font-semibold text-gray-900 mb-4 text-center"></h4>
                    <div style={{ height: 'calc(100vh - 500px)', minHeight: '400px', width: '100%' }}>
                      <Bar 
                        data={{
                          labels: draftFactoryTimelineData.labels,
                          datasets: draftFactoryTimelineData.datasets
                        }} 
                        options={{
                          ...barChartOptions,
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            ...barChartOptions.plugins,
                            tooltip: {
                              ...barChartOptions.plugins.tooltip,
                              callbacks: {
                                ...barChartOptions.plugins.tooltip.callbacks,
                                label: (context: any) => {
                                  const label = context.label || '';
                                  const value = context.parsed.y;
                                  const parts = label.split(' - ');
                                  if (parts.length >= 3) {
                                    const employee = parts[1];
                                    const details = draftFactoryTimelineData.details?.[label];
                                    if (details) {
                                      const daysText = details.daysSinceCreation === 0 ? 'Today' : 
                                                      details.daysSinceCreation === 1 ? '1 day ago' : 
                                                      `${details.daysSinceCreation} days ago`;
                                      return [
                                        `Employee: ${employee}`,
                                        `Drafts: ${value}`,
                                        `Created: ${daysText}`
                                      ];
                                    }
                                  }
                                  return `${label}: ${value} drafts`;
                                }
                              }
                            }
                          },
                          scales: {
                            ...barChartOptions.scales,
                            x: {
                              ...barChartOptions.scales.x,
                              ticks: {
                                ...barChartOptions.scales.x.ticks,
                                maxRotation: 45,
                                minRotation: 45,
                                font: { size: 10, weight: 'bold' as const }
                              }
                            }
                          }
                        }} 
                        plugins={[ChartDataLabels]} 
                      />
                    </div>
                  </div>
                )}

                {/* Approved Factory and Employee (for approved RCCAs only) - Full Screen Bar Chart */}
                {type === 'approved' && approvedFactoryEmployeeData && (
                  <div className="bg-gray-50 rounded-lg p-4 w-full">
                    <h4 className="text-md font-semibold text-gray-900 mb-4 text-center"></h4>
                    <div style={{ height: 'calc(100vh - 500px)', minHeight: '400px', width: '100%' }}>
                      <Bar 
                        data={{
                          labels: approvedFactoryEmployeeData.labels,
                          datasets: approvedFactoryEmployeeData.datasets
                        }} 
                        options={{
                          ...barChartOptions,
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            ...barChartOptions.plugins,
                            tooltip: {
                              ...barChartOptions.plugins.tooltip,
                              callbacks: {
                                ...barChartOptions.plugins.tooltip.callbacks,
                                label: (context: any) => {
                                  const label = context.label || '';
                                  const value = context.parsed.y;
                                  const parts = label.split(' - ');
                                  if (parts.length >= 2) {
                                    const factory = parts[0];
                                    const employee = parts[1];
                                    const details = approvedFactoryEmployeeData.details?.[label];
                                    if (details) {
                                      return [
                                        `Factory: ${factory}`,
                                        `Employee: ${employee}`,
                                        `Approved RCCAs: ${value}`
                                      ];
                                    }
                                  }
                                  return `${label}: ${value} approved RCCAs`;
                                }
                              }
                            }
                          },
                          scales: {
                            ...barChartOptions.scales,
                            x: {
                              ...barChartOptions.scales.x,
                              ticks: {
                                ...barChartOptions.scales.x.ticks,
                                maxRotation: 45,
                                minRotation: 45,
                                font: { size: 10, weight: 'bold' as const }
                              }
                            }
                          }
                        }} 
                        plugins={[ChartDataLabels]} 
                      />
                    </div>
                  </div>
                )}

                              {/* Pending RCCAs Horizontal Bar Chart (for pending-approval only) */}
               {type === 'pending-approval' && pendingRCCAsHorizontalData && (
                 <div className="bg-gray-50 rounded-lg p-4 w-full">
                   <h4 className="text-md font-semibold text-gray-900 mb-4 text-center">Pending Approval RCCAs - Horizontal Bar Chart</h4>
                   <div style={{ height: 'calc(100vh - 500px)', minHeight: '400px', width: '100%' }}>
                     <Bar 
                       data={{
                         labels: pendingRCCAsHorizontalData.labels,
                         datasets: pendingRCCAsHorizontalData.datasets
                       }} 
                       options={{
                         indexAxis: 'y' as const, // Make it horizontal
                         responsive: true,
                         maintainAspectRatio: false,
                         plugins: {
                           legend: {
                             display: false
                           },
                           tooltip: {
                             backgroundColor: 'rgba(0, 0, 0, 0.8)',
                             titleColor: '#ffffff',
                             bodyColor: '#ffffff',
                             borderColor: '#ffffff',
                             borderWidth: 1,
                             cornerRadius: 8,
                                                            callbacks: {
                                 title: (context: any) => {
                                   const employeeName = context[0].label || '';
                                   return `Employee: ${employeeName}`;
                                 },
                                 label: (context: any) => {
                                   const employeeName = context.label || '';
                                   const value = context.parsed.x;
                                   // Find the employee ID from the name
                                   const employeeId = Object.keys(pendingRCCAsHorizontalData.details || {}).find(
                                     id => pendingRCCAsHorizontalData.details[id].employeeName === employeeName
                                   );
                                   const details = employeeId ? pendingRCCAsHorizontalData.details[employeeId] : null;
                                   if (details) {
                                   const avgPendingDaysText = details.avgPendingDays === 0 ? 'Today' : 
                                                             details.avgPendingDays === 1 ? '1 day ago' : 
                                                             `${details.avgPendingDays} days ago (avg)`;
                                   const maxPendingDaysText = details.maxPendingDays === 0 ? 'Today' : 
                                                            details.maxPendingDays === 1 ? '1 day ago' : 
                                                            `${details.maxPendingDays} days ago (max)`;
                                   
                                   // Format status breakdown
                                   const statusBreakdownText = Object.entries(details.statusBreakdown)
                                     .map(([status, count]) => `${status}: ${count}`)
                                     .join(', ');
                                   
                                                                      return [
                                     `Factory: ${details.factory}`,
                                     `Pending RCCAs: ${value}`,
                                     `Status Breakdown: ${statusBreakdownText}`,
                                    
                                    ];
                                 }
                                 return `${employeeName}: ${value} pending RCCAs`;
                               }
                             }
                           },
                           datalabels: {
                             display: true,
                             color: '#ffffff',
                             font: { weight: 'bold' as const, size: 12 },
                             anchor: 'end' as const,
                             align: 'center' as const,
                             offset: 4,
                             formatter: (value: any) => {
                               return value;
                             }
                           } as any
                         },
                         scales: {
                           x: {
                             beginAtZero: true,
                             ticks: {
                               font: { size: 12, weight: 'bold' as const },
                               color: '#374151',
                               stepSize: 1
                             },
                             grid: {
                               color: '#E5E7EB'
                             },
                             title: {
                               display: true,
                               text: 'Number of Pending RCCAs',
                               font: { size: 12, weight: 'bold' as const }
                             }
                           },
                           y: {
                             ticks: {
                               font: { size: 12, weight: 'bold' as const },
                               color: '#374151'
                             },
                             grid: {
                               display: false
                             }
                           }
                         }
                       }} 
                       plugins={[ChartDataLabels]} 
                     />
                   </div>
                 </div>
               )}



               {/* Rejected RCCAs Comprehensive Bar Chart (for rejected RCCAs only) */}
               {type === 'rejected' && rejectedRCCAsBarData && (
                 <div className="bg-gray-50 rounded-lg p-4 w-full">
                   <h4 className="text-md font-semibold text-gray-900 mb-4 text-center">Rejected RCCAs - Comprehensive Bar Chart</h4>
                   <div style={{ height: 'calc(100vh - 500px)', minHeight: '400px', width: '100%' }}>
                     <Bar 
                       data={{
                         labels: rejectedRCCAsBarData.labels,
                         datasets: rejectedRCCAsBarData.datasets
                       }} 
                       options={{
                         responsive: true,
                         maintainAspectRatio: false,
                         plugins: {
                           legend: {
                             display: false
                           },
                           tooltip: {
                             backgroundColor: 'rgba(0, 0, 0, 0.8)',
                             titleColor: '#ffffff',
                             bodyColor: '#ffffff',
                             borderColor: '#ffffff',
                             borderWidth: 1,
                             cornerRadius: 8,
                             callbacks: {
                               title: (context: any) => {
                                 const label = context[0].label || '';
                                 return label; // Employee name
                               },
                               label: (context: any) => {
                                 const label = context.label || '';
                                 const value = context.parsed.y;
                                 // Find the employee key from the name
                                 const employeeKey = Object.keys(rejectedRCCAsBarData.details || {}).find(key => 
                                   employeeNameMap[key] === label
                                 );
                                 const details = employeeKey ? rejectedRCCAsBarData.details?.[employeeKey] : null;
                                 
                                 if (details) {
                                   const uniqueReasons = [...new Set(details.rejectionReasons)];
                                   const reasonsText = uniqueReasons.slice(0, 2).join(', ');
                                   const factoryText = details.factories[0] || 'Unknown'; // Show only the first factory
                                   
                                   return [
                                     `Employee: ${details.employee}`,
                                     `Factory: ${factoryText}`,
                                     `Error Category: ${details.errorCategory}`,
                                     `Rejected RCCAs: ${value}`,
                                     `Rejection Reasons: ${reasonsText}${uniqueReasons.length > 2 ? '...' : ''}`,
                                        ];
                                 }
                                 return `${label}: ${value} rejected RCCAs`;
                               }
                             }
                           },
                           datalabels: {
                             display: true,
                             color: '#ffffff',
                             font: { weight: 'bold' as const, size: 12 },
                             anchor: 'end' as const,
                             align: 'center' as const,
                             offset: 4,
                             formatter: (value: any) => {
                               return value;
                             }
                           } as any
                         },
                         scales: {
                           x: {
                             beginAtZero: true,
                             ticks: {
                               font: { size: 12, weight: 'bold' as const },
                               color: '#374151',
                               stepSize: 1
                             },
                             grid: {
                               color: '#E5E7EB'
                             },
                             title: {
                               display: true,
                               text: 'Number of Rejected RCCAs',
                               font: { size: 12, weight: 'bold' as const }
                             }
                           },
                           y: {
                             ticks: {
                               font: { size: 10, weight: 'bold' as const },
                               color: '#374151',
                               maxRotation: 45,
                               minRotation: 45
                             },
                             grid: {
                               display: false
                             }
                           }
                         }
                       }} 
                       plugins={[ChartDataLabels]} 
                     />
                   </div>
                 </div>
               )}
             </div>
          ) : (
            <div className="text-center py-12">
              <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
              <p className="text-gray-500">No RCCAs found for the selected filters.</p>
              <p className="text-sm text-gray-400 mt-2">Try changing the factory filter or check if there are RCCAs in this category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RCCACharts; 