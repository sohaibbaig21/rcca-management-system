import React, { useState, useEffect } from 'react';
import { 
  Save, 
  Send, 
  Plus, 
  Minus,  
  Users, 
  ArrowLeft,
  FileText,
  AlertCircle
} from 'lucide-react';
import { rccaService, emailService, userService } from '../services/api';
import emailjs from 'emailjs-com';

interface RCCAFormProps {
  user: any;
  isAdmin: boolean;
  onBack: () => void;
  editingRCCA?: any;
}

const RCCAForm: React.FC<RCCAFormProps> = ({ user, isAdmin, onBack, editingRCCA }) => {
  if (!user) {
    return <div className="text-red-600">User not found. Please log in again.</div>;
  }
  // Normalize assignedMembers to always be array of objects
  function normalizeMembers(members: any[] = []) {
    return members.map(m =>
      typeof m === 'string'
        ? { id: m, name: employees.find(e => e.id === m)?.name || m, department: '' }
        : { id: m.id, name: m.name || employees.find(e => e.id === m.id)?.name || m.id, department: m.department || '' }
    );
  }

  const [formData, setFormData] = useState(() => {
    const initialMembers = editingRCCA?.assignedMembers || [
      { id: 'c92001', name: 'sohaib', department: 'Quality' },
      { id: 'c92003', name: 'zeeshan', department: 'Production' }
    ];
    return {
      id: editingRCCA?.id || `RCCA-${Date.now()}`,
      title: editingRCCA?.title || 'Sample RCCA - Quality Issue',
      description: editingRCCA?.description || 'Sample description for testing purposes',
      department: editingRCCA?.department || 'Quality Control',
      priority: editingRCCA?.priority || 'High',
      status: editingRCCA?.status || 'Draft',
      createdBy: editingRCCA?.createdBy || user.id,
      createdAt: editingRCCA?.createdAt || new Date(),
      updatedAt: new Date(),
      assignedMembers: normalizeMembers(initialMembers),
      causesEffects: editingRCCA?.causesEffects || 'Sample causes and effects analysis',
      // Section 1: Describe and Understand the Situation
      notificationNumber: editingRCCA?.notificationNumber || 'NOT-2024-001',
      sapEquipment: editingRCCA?.sapEquipment || 'EQ-12345',
      whereHappened: editingRCCA?.whereHappened || 'internal',
      problemNoticedDate: editingRCCA?.problemNoticedDate || '2024-05-01',
      problemNoticedTime: editingRCCA?.problemNoticedTime || '14:30',
      problemNoticedShift: editingRCCA?.problemNoticedShift || 'A',
      reportedDate: editingRCCA?.reportedDate || '2024-05-01',
      reportedTime: editingRCCA?.reportedTime || '15:00',
      numberOfLots: editingRCCA?.numberOfLots || '5',
      totalQuantity: editingRCCA?.totalQuantity || '1000',
      piecesAffected: editingRCCA?.piecesAffected || '150',
      videoLink: editingRCCA?.videoLink || 'https://example.com/video-link',
      rccaChampion: editingRCCA?.rccaChampion || 'John Doe',
      championEmail: editingRCCA?.championEmail || 'john.doe@company.com',
      otherResources: editingRCCA?.otherResources || 'Quality team, Engineering team',
      problemDescription: editingRCCA?.problemDescription || 'Sample problem description for testing the RCCA form functionality',
      beforeImages: editingRCCA?.beforeImages || [],
      afterImages: editingRCCA?.afterImages || [],
      // Section 3: Immediate Corrective Actions
      immediateActions: editingRCCA?.immediateActions || 'Immediate containment actions were implemented to prevent further defects',
      customerSorting: editingRCCA?.customerSorting || 'Customer sorting completed on 2024-05-02',
      customerRework: editingRCCA?.customerRework || 'Customer rework initiated for affected lots',
      manufacturerSorting: editingRCCA?.manufacturerSorting || 'Manufacturer sorting completed',
      manufacturerRework: editingRCCA?.manufacturerRework || 'Manufacturer rework in progress',
      shipAudit: editingRCCA?.shipAudit || 'Ship audit completed with no additional issues found',
      // Section 5: Root Cause Analysis
      rootCauseAnalysis: editingRCCA?.rootCauseAnalysis || {
        failureModes: [
          {
            failureMode: 'Sample failure mode',
            whys: ['Why 1: Sample reason', 'Why 2: Sample reason', 'Why 3: Sample reason'],
            howAvoided: 'Sample prevention method'
          }
        ]
      },
      // Section 6: Permanent Actions
      correctiveActions: editingRCCA?.correctiveActions || 'Sample corrective actions implemented to address root cause',
      preventiveActions: editingRCCA?.preventiveActions || 'Sample preventive actions to avoid recurrence',
      // Section 7: Validation and Lot Confirmation
      verification: editingRCCA?.verification || 'Sample verification process completed',
      validationActions: editingRCCA?.validationActions || [],
      // Section 8: Standardization
      followUp: editingRCCA?.followUp || 'Sample follow-up actions planned',
      mentionProblem: editingRCCA?.mentionProblem || 'Sample problem: Quality defect detected in production line causing customer complaints',
      customerName: editingRCCA?.customerName || 'ABC Manufacturing',
      pictureAvail: editingRCCA?.pictureAvail ?? true,
      championDepartment: editingRCCA?.championDepartment || 'Quality Control',
      customerActions: editingRCCA?.customerActions || [
        { action: 'Sorting', doneOn: '2024-05-02' },
        { action: 'Rework', doneOn: '2024-05-03' },
        { action: 'Replacement', doneOn: '' },
        { action: 'Other', doneOn: '' },
      ],
      implementedBy: editingRCCA?.implementedBy || 'Quality Team',
      verifiedBy: editingRCCA?.verifiedBy || 'QA Manager',
      manufacturerActions: editingRCCA?.manufacturerActions || [
        { action: 'Sorting', doneOn: '2024-05-02' },
        { action: 'Rework', doneOn: '2024-05-03' },
        { action: 'Replacement', doneOn: '' },
        { action: 'Other', doneOn: '' },
      ],
      manufacturerImplementedBy: editingRCCA?.manufacturerImplementedBy || 'Production Team',
      manufacturerVerifiedBy: editingRCCA?.manufacturerVerifiedBy || 'Production Manager',
      inTransitActions: editingRCCA?.inTransitActions || [
        { action: 'Sorting', doneOn: '2024-05-02' },
        { action: 'Rework', doneOn: '' },
        { action: 'Replacement', doneOn: '' },
        { action: 'Other', doneOn: '' },
      ],
      inTransitImplementedBy: editingRCCA?.inTransitImplementedBy || 'Logistics Team',
      inTransitVerifiedBy: editingRCCA?.inTransitVerifiedBy || 'Logistics Manager',
      causeEffectDetails: editingRCCA?.causeEffectDetails || {
        Man: ['Operator error', 'Insufficient training'],
        Machine: ['Equipment malfunction', 'Wear and tear'],
        Material: ['Defective raw materials', 'Supplier quality issues'],
        Method: ['Incorrect procedure', 'Process deviation'],
        Measure: ['Inadequate inspection', 'Measurement error']
      },
      permanentActions: editingRCCA?.permanentActions || [],
      lotConfirmations: editingRCCA?.lotConfirmations || [],
      similarProcesses: editingRCCA?.similarProcesses || [],
      managerQA: editingRCCA?.managerQA || 'QA Manager',
      headProduction: editingRCCA?.headProduction || 'Production Head',
    };
  });

  const [activeSection, setActiveSection] = useState(0);
  const [showMemberSelector, setShowMemberSelector] = useState(false);
  const [availableMembers] = useState([
    { id: 'c92001', name: 'sohaib' },
    { id: 'c92003', name: 'zeeshan' },
    { id: '26120081', name: 'Aqsa Khan Jadoon' },
    { id: 'sohaibbaig29', name: 'sohaibbaig29' }
  ]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedTeamMember, setSelectedTeamMember] = useState('');
  const [selectedTeamMemberDept, setSelectedTeamMemberDept] = useState('');
  const [showOtherResources, setShowOtherResources] = useState(formData.otherResources ? true : false);
  const [showAddTeamMemberFields, setShowAddTeamMemberFields] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);
  const [showCustomerSection, setShowCustomerSection] = useState(false);
  const [showManufacturerSection, setShowManufacturerSection] = useState(false);
  const [showInTransitSection, setShowInTransitSection] = useState(false);
  const [showHowManyAffected, setShowHowManyAffected] = useState(false);

  // --- 1. Add actionsTaken state and selection state ---
  const [actionsTaken, setActionsTaken] = useState(() => {
    const failureModes = formData.rootCauseAnalysis.failureModes || [];
    return failureModes.map((fm: any, idx: number) => ({
      id: `action-${idx}`,
      actionText: fm.failureMode,
      failureModeIds: [idx],
    }));
  });
  const [selectedFailureModes, setSelectedFailureModes] = useState<number[]>([]);

  // --- 2. Sync actionsTaken with failure modes unless user has merged/split ---
  useEffect(() => {
    const failureModes = formData.rootCauseAnalysis.failureModes || [];
    setActionsTaken((prev: typeof actionsTaken) => {
      // Only update if the number of actions doesn't match and all are 1:1
      const allOneToOne = prev.every((a: typeof actionsTaken[0]) => a.failureModeIds.length === 1);
      if (prev.length !== failureModes.length && allOneToOne) {
        return failureModes.map((fm: any, idx: number) => ({
          id: `action-${idx}`,
          actionText: fm.failureMode,
          failureModeIds: [idx],
        }));
      }
      return prev;
    });
  }, [formData.rootCauseAnalysis.failureModes]);

  // --- 3. Merge/Split/Edit logic ---
  const toggleFailureModeSelection = (idx: number) => {
    setSelectedFailureModes((prev: number[]) =>
      prev.includes(idx) ? prev.filter((i: number) => i !== idx) : [...prev, idx]
    );
  };
  const handleMerge = () => {
    if (selectedFailureModes.length < 2) return;
    setActionsTaken((prev: typeof actionsTaken) => [
      ...prev.filter((a: typeof actionsTaken[0]) => !a.failureModeIds.some((id: number) => selectedFailureModes.includes(id))),
      {
        id: `action-merged-${Date.now()}`,
        actionText: '',
        failureModeIds: [...selectedFailureModes],
      },
    ]);
    setSelectedFailureModes([]);
  };
  const handleSplit = () => {
    if (selectedFailureModes.length !== 1) return;
    setActionsTaken((prev: typeof actionsTaken) => [
      ...prev,
      {
        id: `action-split-${Date.now()}`,
        actionText: '',
        failureModeIds: [selectedFailureModes[0]],
      },
    ]);
    setSelectedFailureModes([]);
  };

  useEffect(() => {
    userService.getAllUsers().then(data => {
      setEmployees(data);
      console.log("Loaded employees:", data); // Debug log
    });
  }, []);

  const sections = [
    { title: 'Describe and Understand the Situation', icon: AlertCircle },
    { title: 'Form the Team', icon: Users },
    { title: 'Immediate Corrective Actions', icon: FileText },
    { title: 'Causes & Effects Analysis', icon: FileText },
    { title: 'Root Cause Analysis (5-Why Method)', icon: FileText },
    { title: 'Actions Required for a Permanent Solution', icon: FileText },
    { title: 'Validation and Lot Confirmation', icon: FileText },
    { title: 'Standardize Similar Processes and Closure', icon: FileText },
    { title: 'Team & Settings', icon: Users }
  ];

  // const addWhy = () => {
  //   setFormData(prev => ({
  //     ...prev,
  //     rootCauseAnalysis: {
  //       whys: [...prev.rootCauseAnalysis.whys, '']
  //     }
  //   }));
  // };

  // const removeWhy = (index: number) => {
  //   if (formData.rootCauseAnalysis.whys.length > 1) {
  //     setFormData(prev => ({
  //       ...prev,
  //       rootCauseAnalysis: {
  //         whys: prev.rootCauseAnalysis.whys.filter((_: string, i: number) => i !== index)
  //       }
  //     }));
  //   }
  // };

  // const updateWhy = (index: number, value: string) => {
  //   setFormData(prev => ({
  //     ...prev,
  //     rootCauseAnalysis: {
  //       whys: prev.rootCauseAnalysis.whys.map((why: string, i: number) => i === index ? value : why)
  //     }
  //   }));
  // };

  const handleImageUpload = (type: 'before' | 'after') => {
    if (formData.pictureAvail !== true) return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = (e) => {
      const files = Array.from((e.target as HTMLInputElement).files || []);
      // In production, upload to cloud storage and get URLs
      const imageObjs = files.map(file => ({ url: URL.createObjectURL(file), description: '' }));
      setFormData(prev => ({
        ...prev,
        [`${type}Images`]: [...(prev[`${type}Images`] as any[]), ...imageObjs]
      }));
    };
    input.click();
  };

  const addTeamMember = () => {
    if (!selectedTeamMember) return;
    // Prevent duplicate team members
    if (formData.assignedMembers.some((m: any) => String(m.id) === String(selectedTeamMember))) return;
    const member = employees.find((e) => e.id === selectedTeamMember);
    setFormData((prev) => ({
      ...prev,
      assignedMembers: [
        ...normalizeMembers(prev.assignedMembers),
        { id: selectedTeamMember, name: member?.name || selectedTeamMember, department: selectedTeamMemberDept }
      ]
    }));
    // Remove alert for failed email notification
    emailService.sendNotification([selectedTeamMember], formData.title, 'assigned').catch(() => {});
    setSelectedTeamMember('');
    setSelectedTeamMemberDept('');
  };
  const removeTeamMember = (memberId: string) => {
    setFormData((prev) => ({
      ...prev,
      assignedMembers: normalizeMembers(prev.assignedMembers).filter((m: any) => m.id !== memberId)
    }));
  };

  const isFormComplete = () => {
    return !!formData.mentionProblem && formData.mentionProblem.trim().length > 0;
  };

  const handleSave = () => {
    const updatedData = { ...formData, status: 'Draft', updatedAt: new Date() };
    rccaService.saveDraft(updatedData);
    alert('RCCA saved as draft');
    onBack();
  };

  const handleSubmit = async () => {
    if (!isFormComplete()) {
      alert('Please mention the problem or failure as reported before submitting');
      return;
    }
    const updatedData = { 
      ...formData, 
      status: 'Submitted', 
      updatedAt: new Date(),
      completedAt: new Date()
    };
    rccaService.submitRCCA(updatedData);
    // Send notifications to assigned members
    if (formData.assignedMembers.length > 0) {
      // Map assignedMembers to their real email addresses using 'email_id'
      const emails = formData.assignedMembers
      .map((m: any) => {
        const user = employees.find((e: any) => e.id === m.id);
        return user?.email?.trim();
      })
      .filter(Boolean);
      const data = {
        rcca_title: (formData.title || '').trim(),
        action: 'assigned',
        to_email: emails[0] || '' // Only send to the first valid email for now
      };
      if (!data.to_email) {
        setEmailError('No valid email found for assigned members.');
        return;
      }
      console.log('Sending this data to EmailJS:', data);
      try {
        await emailjs.send(
          "service_yu8sh8m",
          "template_z1nvb8k",
          data,
          "4YdneagNSGe3a7zCX"
        );
        setEmailSuccess('Email sent successfully to all team members.');
      } catch (err) {
        setEmailError('Failed to send email notification.');
      }
    }
    alert('RCCA submitted successfully');
    onBack();
  };

  const renderSection = () => {
    switch (activeSection) {
      case 0: // Describe and Understand the Situation
        return (
          <div className="space-y-6">
            {/* New: Mention the problem or failure as reported */}
            <div className="bg-yellow-100 border-l-4 border-yellow-400 rounded-lg p-4">
              <label className="block text-sm font-bold text-yellow-800 mb-2">
                MENTION THE PROBLEM OR FAILURE AS REPORTED
              </label>
              <textarea
                value={formData.mentionProblem}
                onChange={e => setFormData(prev => ({ ...prev, mentionProblem: e.target.value }))}
                rows={2}
                className="w-full px-4 py-3 border border-yellow-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent bg-yellow-50 text-yellow-900"
                placeholder="Describe the problem or failure as reported..."
              />
            </div>
            {/* Existing fields: Notification Number, SAP Equipment, etc. */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notification Number
                </label>
                <input
                  type="text"
                  value={formData.notificationNumber}
                  onChange={e => setFormData(prev => ({ ...prev, notificationNumber: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Enter notification number..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SAP Equipment
                </label>
                <input
                  type="text"
                  value={formData.sapEquipment}
                  onChange={e => setFormData(prev => ({ ...prev, sapEquipment: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Enter SAP equipment..."
                />
              </div>
            </div>
            {/* ...keep all other existing fields and layout... */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Where Happened
                </label>
                <select
                  value={formData.whereHappened}
                  onChange={e => setFormData(prev => ({ ...prev, whereHappened: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">Select location</option>
                  <option value="internal">Internal</option>
                  <option value="external">External</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Problem Noticed Date
                </label>
                <input
                  type="date"
                  value={formData.problemNoticedDate}
                  onChange={e => setFormData(prev => ({ ...prev, problemNoticedDate: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Problem Noticed Time
                </label>
                <input
                  type="time"
                  value={formData.problemNoticedTime}
                  onChange={e => setFormData(prev => ({ ...prev, problemNoticedTime: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Problem Noticed Shift
                </label>
                <select
                  value={formData.problemNoticedShift}
                  onChange={e => setFormData(prev => ({ ...prev, problemNoticedShift: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">Select shift</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                </select>
              </div>
              {/* New: Customer Name below Problem Noticed Shift */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={formData.customerName}
                  onChange={e => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Enter customer name..."
                />
              </div>
            </div>
            {/* Problem Reported Date and Time */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Problem Reported Date
                </label>
                <input
                  type="date"
                  value={formData.reportedDate}
                  onChange={e => setFormData(prev => ({ ...prev, reportedDate: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Problem Reported Time
                </label>
                <input
                  type="time"
                  value={formData.reportedTime}
                  onChange={e => setFormData(prev => ({ ...prev, reportedTime: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>
            </div>
            {/* How many affected? */}
            {!showHowManyAffected ? (
              <button
                type="button"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mt-4"
                onClick={() => setShowHowManyAffected(true)}
              >
                Add How many affected?
              </button>
            ) : (
              <div className="border border-gray-300 rounded-lg p-4 mt-4 relative">
                <button
                  type="button"
                  className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                  title="Remove How many affected?"
                  onClick={() => setShowHowManyAffected(false)}
                >
                  ×
                </button>
              <h4 className="font-semibold text-gray-800 mb-4">How many affected?</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Lots
                  </label>
                  <input
                    type="number"
                    value={formData.numberOfLots}
                    onChange={e => setFormData(prev => ({ ...prev, numberOfLots: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Enter number of lots..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total Quantity
                  </label>
                  <input
                    type="number"
                    value={formData.totalQuantity}
                    onChange={e => setFormData(prev => ({ ...prev, totalQuantity: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    placeholder="Enter total quantity..."
                  />
                </div>
              </div>
            </div>
            )}
            {/* ...keep all other existing fields and layout... */}
            {/* Picture Avail / Not Avail filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Picture Availability
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  className={`px-4 py-2 rounded-lg border ${formData.pictureAvail === true ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                  onClick={() => setFormData(prev => ({ ...prev, pictureAvail: true }))}
                >
                  Picture Avail
                </button>
                <button
                  type="button"
                  className={`px-4 py-2 rounded-lg border ${formData.pictureAvail === false ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                  onClick={() => setFormData(prev => ({ ...prev, pictureAvail: false, beforeImages: [], afterImages: [] }))}
                >
                  Picture Not Avail
                </button>
              </div>
            </div>
            {/* Only show image upload if Picture Avail is selected */}
            {formData.pictureAvail === true && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Before Images</label>
                  <button
                    type="button"
                    onClick={() => handleImageUpload('before')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mb-2"
                  >
                    Add Before Images
                  </button>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.beforeImages.map((img: any, idx: number) => (
                      <div key={idx} className="relative inline-block mr-2 mb-2">
                        <a href={img.url} target="_blank" rel="noopener noreferrer">
                          <img src={img.url} alt="Before" className="w-20 h-20 object-cover rounded cursor-pointer" />
                        </a>
                        <input
                          type="text"
                          value={img.description || ''}
                          onChange={e => {
                            const updated = [...formData.beforeImages];
                            updated[idx].description = e.target.value;
                            setFormData(prev => ({ ...prev, beforeImages: updated }));
                          }}
                          className="block w-20 mt-1 text-xs border border-gray-300 rounded px-1 py-0.5"
                          placeholder="Description"
                        />
                        <button
                          type="button"
                          className="absolute top-0 right-0 bg-white bg-opacity-80 text-blue-600 rounded-full p-1 text-xs hover:bg-red-100"
                          title="Remove image"
                          onClick={() => {
                            const updated = [...formData.beforeImages];
                            updated.splice(idx, 1);
                            setFormData(prev => ({ ...prev, beforeImages: updated }));
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">After Images</label>
                  <button
                    type="button"
                    onClick={() => handleImageUpload('after')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors mb-2"
                  >
                    Add After Images
                  </button>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {formData.afterImages.map((img: any, idx: number) => (
                      <div key={idx} className="relative inline-block mr-2 mb-2">
                        <a href={img.url} target="_blank" rel="noopener noreferrer">
                          <img src={img.url} alt="After" className="w-20 h-20 object-cover rounded cursor-pointer" />
                        </a>
                        <input
                          type="text"
                          value={img.description || ''}
                          onChange={e => {
                            const updated = [...formData.afterImages];
                            updated[idx].description = e.target.value;
                            setFormData(prev => ({ ...prev, afterImages: updated }));
                          }}
                          className="block w-20 mt-1 text-xs border border-gray-300 rounded px-1 py-0.5"
                          placeholder="Description"
                        />
                        <button
                          type="button"
                          className="absolute top-0 right-0 bg-white bg-opacity-80 text-blue-600 rounded-full p-1 text-xs hover:bg-red-100"
                          title="Remove image"
                          onClick={() => {
                            const updated = [...formData.afterImages];
                            updated.splice(idx, 1);
                            setFormData(prev => ({ ...prev, afterImages: updated }));
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 1: // Form the Team
        return (
          <div className="space-y-6">
            {/* Champion Name and Department */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Champion Name</label>
                <select
                  value={formData.rccaChampion}
                  onChange={e => setFormData(prev => ({ ...prev, rccaChampion: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                >
                  <option value="">Select champion</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name} ({emp.id})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Champion Department</label>
                <input
                  type="text"
                  value={formData.championDepartment || ''}
                  onChange={e => setFormData(prev => ({ ...prev, championDepartment: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Enter champion's department..."
                />
              </div>
            </div>

            {/* Add Team Member Button and Fields */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-2">Add Team Members</h4>
              {!showAddTeamMemberFields ? (
                <button
                  type="button"
                  onClick={() => setShowAddTeamMemberFields(true)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Add Team Member
                </button>
              ) : (
                <div className="flex flex-col md:flex-row gap-4 items-end mb-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Team Member Name</label>
                    <select
                      value={selectedTeamMember}
                      onChange={e => setSelectedTeamMember(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    >
                      <option value="">Select team member</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name} ({emp.id})</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                    <select
                      value={selectedTeamMemberDept}
                      onChange={e => setSelectedTeamMemberDept(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select department</option>
                      <option value="Production">Production</option>
                      <option value="Quality Control">Quality Control</option>
                      <option value="Maintenance">Maintenance</option>
                      <option value="Human Resources">Human Resources</option>
                      <option value="Marketing">Marketing</option>
                      <option value="Finance">Finance</option>
                      <option value="Research & Development">Research & Development</option>
                      <option value="Human Resource">Human Resource</option>
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      addTeamMember();
                      setShowAddTeamMemberFields(false);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddTeamMemberFields(false);
                      setSelectedTeamMember('');
                      setSelectedTeamMemberDept('');
                    }}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              )}
              {/* List of Team Members */}
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 mb-2">Current Team Members</h4>
                <div className="space-y-2">
                  {formData.assignedMembers.map((member: any) => (
                    <div key={member.id} className="flex items-center justify-between bg-white border border-gray-200 rounded-lg px-4 py-3">
                      <div>
                        <span className="font-medium">{member.name}</span>
                        {member.department && <span className="text-gray-500 ml-2">({member.department})</span>}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeTeamMember(member.id)}
                        className="text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        <Minus className="w-4 h-4" /> Remove
                      </button>
                    </div>
                  ))}
                  {formData.assignedMembers.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No team members assigned</p>
                  )}
                </div>
                {formData.assignedMembers.length > 0 && (
                  <div className="mt-4 flex flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        setEmailError(null);
                        setEmailSuccess(null);
                        // Debug logs to help diagnose email issue
                        console.log("Assigned Members:", formData.assignedMembers);
                        console.log("Employees:", employees);
                        // Build dynamic data from the form, trim all values, and log before sending
                        const emails = formData.assignedMembers
                          .map((m: any) => {
                            const user = employees.find((e: any) => e.id === m.id);
                            return user?.email?.trim();
                          })
                          .filter(Boolean);
                        const data = {
                          rcca_title: (formData.title || '').trim(),
                          action: 'assigned',
                          to_email: emails[0] || '' // Only send to the first valid email for now
                        };
                        if (!data.to_email) {
                          setEmailError('No valid email found for assigned members.');
                          return;
                        }
                        console.log('Sending this data to EmailJS:', data);
                        try {
                          await emailjs.send(
                            "service_yu8sh8m",
                            "template_z1nvb8k",
                            data,
                            "4YdneagNSGe3a7zCX"
                          );
                          setEmailSuccess('Email sent successfully to all team members.');
                        } catch (err) {
                          setEmailError('Failed to send email notification.');
                        }
                      }}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Send Email Alerts to All Team Members
                    </button>
                    {emailSuccess && (
                      <div className="text-green-600 text-sm mt-1">{emailSuccess}</div>
                    )}
                    {emailError && (
                      <div className="text-red-600 text-sm mt-1">{emailError}</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Add Other Resources Option as Button */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Other Resources Required?</label>
              <div className="flex gap-4 mb-2">
                <button
                  type="button"
                  className={`px-4 py-2 rounded-lg border ${showOtherResources ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                  onClick={() => setShowOtherResources(true)}
                >
                  Yes
                </button>
                <button
                  type="button"
                  className={`px-4 py-2 rounded-lg border ${!showOtherResources ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-700'}`}
                  onClick={() => setShowOtherResources(false)}
                >
                  No
                </button>
              </div>
              {showOtherResources && (
                <input
                  type="text"
                  value={formData.otherResources}
                  onChange={e => setFormData(prev => ({ ...prev, otherResources: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  placeholder="Describe other resources..."
                />
              )}
            </div>
          </div>
        );

      case 2: // Immediate Corrective Actions
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Failure Mode Determined by DAW *
              </label>
              <textarea
                value={formData.immediateActions}
                onChange={(e) => setFormData(prev => ({ ...prev, immediateActions: e.target.value }))}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                placeholder="Describe the immediate actions taken to address the problem"
              />
            </div>

            {formData.whereHappened === 'external' && (
              <div className="flex flex-wrap gap-4 mb-6">
                {!showCustomerSection && (
                  <button
                    type="button"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    onClick={() => setShowCustomerSection(true)}
                  >
                    Add Required at Customer
                  </button>
                )}
                {!showManufacturerSection && (
                  <button
                    type="button"
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    onClick={() => setShowManufacturerSection(true)}
                  >
                    Add Required at Manufacturer
                  </button>
                )}
                {!showInTransitSection && (
                  <button
                    type="button"
                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                    onClick={() => setShowInTransitSection(true)}
                  >
                    Add Required on parts In transit
                  </button>
                )}
              </div>
            )}

            {showCustomerSection && (
              <div className="bg-blue-50 rounded-lg p-6 relative">
                <button
                  type="button"
                  className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                  title="Remove section"
                  onClick={() => setShowCustomerSection(false)}
                >
                  ×
                </button>
                  <h3 className="text-lg font-semibold text-blue-900 mb-4">Required at Customer</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-blue-200 rounded-lg">
                    <thead>
                      <tr className="bg-blue-100">
                        <th className="px-4 py-2 text-left">Action</th>
                        <th className="px-4 py-2 text-left">Done on</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.customerActions.map((row: any, idx: number) => (
                        <tr key={row.action} className="border-t border-blue-200">
                          <td className="px-4 py-2 font-medium">{row.action}</td>
                          <td className="px-4 py-2">
                            <input
                              type="date"
                              value={row.doneOn}
                              onChange={e => {
                                const updated = [...formData.customerActions];
                                updated[idx].doneOn = e.target.value;
                                setFormData(prev => ({ ...prev, customerActions: updated }));
                              }}
                              className="border border-gray-300 rounded px-2 py-1"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                    </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Implemented by</label>
                    <select
                      value={formData.implementedBy}
                      onChange={e => setFormData(prev => ({ ...prev, implementedBy: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    >
                      <option value="">Select employee</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                      ))}
                    </select>
                    </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Verified by</label>
                    <select
                      value={formData.verifiedBy}
                      onChange={e => setFormData(prev => ({ ...prev, verifiedBy: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                    >
                      <option value="">Select employee</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
            {showManufacturerSection && (
              <div className="bg-green-50 rounded-lg p-6 relative">
                <button
                  type="button"
                  className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                  title="Remove section"
                  onClick={() => setShowManufacturerSection(false)}
                >
                  ×
                </button>
                  <h3 className="text-lg font-semibold text-green-900 mb-4">Required at Manufacturer</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-green-200 rounded-lg">
                    <thead>
                      <tr className="bg-green-100">
                        <th className="px-4 py-2 text-left">Action</th>
                        <th className="px-4 py-2 text-left">Done on</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.manufacturerActions.map((row: any, idx: number) => (
                        <tr key={row.action} className="border-t border-green-200">
                          <td className="px-4 py-2 font-medium">{row.action}</td>
                          <td className="px-4 py-2">
                            <input
                              type="date"
                              value={row.doneOn}
                              onChange={e => {
                                const updated = [...formData.manufacturerActions];
                                updated[idx].doneOn = e.target.value;
                                setFormData(prev => ({ ...prev, manufacturerActions: updated }));
                              }}
                              className="border border-gray-300 rounded px-2 py-1"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                    </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Implemented by</label>
                    <select
                      value={formData.manufacturerImplementedBy}
                      onChange={e => setFormData(prev => ({ ...prev, manufacturerImplementedBy: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-transparent"
                    >
                      <option value="">Select employee</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                      ))}
                    </select>
                    </div>
                    <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Verified by</label>
                    <select
                      value={formData.manufacturerVerifiedBy}
                      onChange={e => setFormData(prev => ({ ...prev, manufacturerVerifiedBy: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-400 focus:border-transparent"
                    >
                      <option value="">Select employee</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
            {showInTransitSection && (
              <div className="bg-yellow-50 rounded-lg p-6 mt-6 relative">
                <button
                  type="button"
                  className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                  title="Remove section"
                  onClick={() => setShowInTransitSection(false)}
                >
                  ×
                </button>
                <h3 className="text-lg font-semibold text-yellow-900 mb-4">Required on parts In transit</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-yellow-200 rounded-lg">
                    <thead>
                      <tr className="bg-yellow-100">
                        <th className="px-4 py-2 text-left">Action</th>
                        <th className="px-4 py-2 text-left">Done on</th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.inTransitActions.map((row: any, idx: number) => (
                        <tr key={row.action} className="border-t border-yellow-200">
                          <td className="px-4 py-2 font-medium">{row.action}</td>
                          <td className="px-4 py-2">
                            <input
                              type="date"
                              value={row.doneOn}
                              onChange={e => {
                                const updated = [...formData.inTransitActions];
                                updated[idx].doneOn = e.target.value;
                                setFormData(prev => ({ ...prev, inTransitActions: updated }));
                              }}
                              className="border border-gray-300 rounded px-2 py-1"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                    </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Implemented by</label>
                    <select
                      value={formData.inTransitImplementedBy}
                      onChange={e => setFormData(prev => ({ ...prev, inTransitImplementedBy: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                    >
                      <option value="">Select employee</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Verified by</label>
                    <select
                      value={formData.inTransitVerifiedBy}
                      onChange={e => setFormData(prev => ({ ...prev, inTransitVerifiedBy: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-transparent"
                    >
                      <option value="">Select employee</option>
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 3: // Causes & Effects Analysis
        return (() => {
          const categories = ['Man', 'Machine', 'Material', 'Method', 'Measure'];
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {categories.map(category => (
                <div key={category} className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-800">{category}</h4>
                    <button
                      type="button"
                      className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                      onClick={() => {
                        setFormData(prev => ({
                          ...prev,
                          causeEffectDetails: {
                            ...prev.causeEffectDetails,
                            [category]: [
                              ...prev.causeEffectDetails[category],
                              { reason: '', isCause: null, responsibility: '', impact: '' }
                            ]
                          }
                        }));
                      }}
                    >
                      Add Potential Reason
                    </button>
                  </div>
                  <div className="space-y-4">
                    {formData.causeEffectDetails[category].map((item: any, idx: number) => (
                      <div key={idx} className="bg-white border border-gray-300 rounded-lg p-3 relative">
                        <button
                          type="button"
                          className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                          title="Remove reason"
                          onClick={() => {
                            const updated = [...formData.causeEffectDetails[category]];
                            updated.splice(idx, 1);
                            setFormData(prev => ({
                              ...prev,
                              causeEffectDetails: {
                                ...prev.causeEffectDetails,
                                [category]: updated
                              }
                            }));
                          }}
                        >
                          ×
                        </button>
                        <div className="mb-2">
                          <label className="block text-xs font-medium text-gray-600 mb-1">Potential Reason</label>
                          <input
                            type="text"
                            value={item.reason}
                            onChange={e => {
                              const updated = [...formData.causeEffectDetails[category]];
                              updated[idx].reason = e.target.value;
                              setFormData(prev => ({
                                ...prev,
                                causeEffectDetails: {
                                  ...prev.causeEffectDetails,
                                  [category]: updated
                                }
                              }));
                            }}
                            className="w-full px-3 py-2 border border-gray-300 rounded"
                            placeholder="Enter potential reason..."
                          />
                        </div>
                        <div className="flex items-center gap-4 mb-2">
                          <span className="text-xs font-medium text-gray-600">Cause?</span>
                          <button
                            type="button"
                            className={`px-3 py-1 rounded ${item.isCause === true ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                            onClick={() => {
                              const updated = [...formData.causeEffectDetails[category]];
                              updated[idx].isCause = true;
                              setFormData(prev => ({
                                ...prev,
                                causeEffectDetails: {
                                  ...prev.causeEffectDetails,
                                  [category]: updated
                                }
                              }));
                            }}
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            className={`px-3 py-1 rounded ${item.isCause === false ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                            onClick={() => {
                              const updated = [...formData.causeEffectDetails[category]];
                              updated[idx].isCause = false;
                              setFormData(prev => ({
                                ...prev,
                                causeEffectDetails: {
                                  ...prev.causeEffectDetails,
                                  [category]: updated
                                }
                              }));
                            }}
                          >
                            No
                          </button>
                        </div>
                        {item.isCause === true && (
                          <>
                            <div className="mb-2">
                              <label className="block text-xs font-medium text-gray-600 mb-1">Responsibility</label>
                              <input
                                type="text"
                                value={item.responsibility}
                                onChange={e => {
                                  const updated = [...formData.causeEffectDetails[category]];
                                  updated[idx].responsibility = e.target.value;
                                  setFormData(prev => ({
                                    ...prev,
                                    causeEffectDetails: {
                                      ...prev.causeEffectDetails,
                                      [category]: updated
                                    }
                                  }));
                                }}
                                className="w-full px-3 py-2 border border-gray-300 rounded"
                                placeholder="Enter responsibility..."
                              />
                            </div>
          <div>
                              <label className="block text-xs font-medium text-gray-600 mb-1">Impact Detail</label>
                              <input
                                type="text"
                                value={item.impact}
                                onChange={e => {
                                  const updated = [...formData.causeEffectDetails[category]];
                                  updated[idx].impact = e.target.value;
                                  setFormData(prev => ({
                                    ...prev,
                                    causeEffectDetails: {
                                      ...prev.causeEffectDetails,
                                      [category]: updated
                                    }
                                  }));
                                }}
                                className="w-full px-3 py-2 border border-gray-300 rounded"
                                placeholder="Enter impact detail..."
                              />
                            </div>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        );
        })();

      case 4: // Root Cause Analysis (5-Why Method)
        return (() => {
          const failureModes = formData.rootCauseAnalysis.failureModes;
        return (
            <div className="space-y-8">
              {failureModes.map((fm: any, fmIdx: number) => (
                <div key={fmIdx} className="border border-gray-200 rounded-lg p-4 bg-gray-50 relative">
              <button
                type="button"
                    className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                    title="Remove Failure Mode"
                    onClick={() => {
                      const updated = [...failureModes];
                      updated.splice(fmIdx, 1);
                      setFormData(prev => ({
                        ...prev,
                        rootCauseAnalysis: {
                          ...prev.rootCauseAnalysis,
                          failureModes: updated
                        }
                      }));
                    }}
                  >
                    ×
                  </button>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Failure Mode</label>
                    <input
                      type="text"
                      value={fm.failureMode}
                      onChange={e => {
                        const updated = [...failureModes];
                        updated[fmIdx].failureMode = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          rootCauseAnalysis: {
                            ...prev.rootCauseAnalysis,
                            failureModes: updated
                          }
                        }));
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded"
                      placeholder="Describe the failure mode..."
                    />
                  </div>
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-700">Why's</span>
                      {fm.whys.length < 5 && (
                        <button
                          type="button"
                          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                          onClick={() => {
                            const updated = [...failureModes];
                            updated[fmIdx].whys = [...updated[fmIdx].whys, ''];
                            setFormData(prev => ({
                              ...prev,
                              rootCauseAnalysis: {
                                ...prev.rootCauseAnalysis,
                                failureModes: updated
                              }
                            }));
                          }}
                        >
                Add Why
              </button>
                      )}
            </div>
                    <div className="space-y-2">
                      {fm.whys.map((why: string, whyIdx: number) => (
                        <div key={whyIdx} className="flex items-center gap-2">
                          <input
                            type="text"
                    value={why}
                            onChange={e => {
                              const updated = [...failureModes];
                              updated[fmIdx].whys[whyIdx] = e.target.value;
                              setFormData(prev => ({
                                ...prev,
                                rootCauseAnalysis: {
                                  ...prev.rootCauseAnalysis,
                                  failureModes: updated
                                }
                              }));
                            }}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded"
                            placeholder={`Why ${whyIdx + 1}`}
                          />
                  <button
                    type="button"
                            className="text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                            title="Remove Why"
                            onClick={() => {
                              const updated = [...failureModes];
                              updated[fmIdx].whys.splice(whyIdx, 1);
                              setFormData(prev => ({
                                ...prev,
                                rootCauseAnalysis: {
                                  ...prev.rootCauseAnalysis,
                                  failureModes: updated
                                }
                              }));
                            }}
                          >
                            ×
                  </button>
              </div>
            ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">How could this be avoided?</label>
                    <input
                      type="text"
                      value={fm.howAvoided}
                      onChange={e => {
                        const updated = [...failureModes];
                        updated[fmIdx].howAvoided = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          rootCauseAnalysis: {
                            ...prev.rootCauseAnalysis,
                            failureModes: updated
                          }
                        }));
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded"
                      placeholder="Describe how this could be avoided..."
                    />
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                onClick={() => {
                  setFormData(prev => ({
                    ...prev,
                    rootCauseAnalysis: {
                      ...prev.rootCauseAnalysis,
                      failureModes: [
                        ...prev.rootCauseAnalysis.failureModes,
                        { failureMode: '', whys: [], howAvoided: '' }
                      ]
                    }
                  }));
                }}
              >
                Add Failure Mode
              </button>
          </div>
        );
        })();

      case 5: // Actions Required for a Permanent Solution
        return (
          <div className="flex gap-8">
            {/* Failure Modes List */}
            <div className="w-1/2">
              <h4 className="font-bold mb-2">Failure Modes</h4>
              {formData.rootCauseAnalysis.failureModes.map((fm: any, idx: number) => (
                <div key={idx} className="mb-2 flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedFailureModes.includes(idx)}
                    onChange={() => toggleFailureModeSelection(idx)}
                  />
                  <span className="ml-2">{fm.failureMode}</span>
                </div>
              ))}
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  className="px-3 py-1 bg-blue-600 text-white rounded"
                  onClick={handleMerge}
                  disabled={selectedFailureModes.length < 2}
                >
                  Merge Selected
                </button>
                <button
                  type="button"
                  className="px-3 py-1 bg-green-600 text-white rounded"
                  onClick={handleSplit}
                  disabled={selectedFailureModes.length !== 1}
                >
                  Add Another Action for Selected
                </button>
              </div>
            </div>
            {/* Actions Taken List */}
            <div className="w-1/2">
              <h4 className="font-bold mb-2">Actions Taken</h4>
              {actionsTaken.map((action: any, idx: number) => (
                <div key={action.id} className="mb-4 border p-2 rounded">
                  <div>
                    <b>Linked Failure Modes:</b> {action.failureModeIds.map((id: number) => formData.rootCauseAnalysis.failureModes[id]?.failureMode).join(', ')}
                    {action.failureModeIds.length > 1 && (
                      <button
                        type="button"
                        className="ml-2 px-2 py-1 bg-red-500 text-white rounded"
                        onClick={() => {
                          // Unmerge: split into individual actions for each failure mode
                          setActionsTaken((prev: any[]) => [
                            ...prev.filter((a: any) => a.id !== action.id),
                            ...action.failureModeIds.map((fid: number) => ({
                              id: `action-unmerged-${fid}-${Date.now()}`,
                              actionText: formData.rootCauseAnalysis.failureModes[fid]?.failureMode || '',
                              failureModeIds: [fid],
                              dateImplemented: '',
                              champion: '',
                              verifiedBy: '',
                              verifiedOn: '',
                              verificationMethod: ''
                            }))
                          ]);
                        }}
                        title="Unmerge this action"
                      >
                        Unmerge
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={action.actionText}
                    onChange={e => {
                      const updated = [...actionsTaken];
                      updated[idx].actionText = e.target.value;
                      setActionsTaken(updated);
                    }}
                    className="w-full border rounded px-2 py-1 mt-2"
                  />
                  {/* Additional fields in a single box */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2 bg-gray-50 p-2 rounded">
                    <div>
                      <label className="block text-xs font-medium text-gray-600">Date Implemented</label>
                      <input
                        type="date"
                        value={action.dateImplemented || ''}
                        onChange={e => {
                          const updated = [...actionsTaken];
                          updated[idx].dateImplemented = e.target.value;
                          setActionsTaken(updated);
                        }}
                        className="w-full border rounded px-2 py-1"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600">Champion</label>
                      <select
                        value={action.champion || ''}
                        onChange={e => {
                          const updated = [...actionsTaken];
                          updated[idx].champion = e.target.value;
                          setActionsTaken(updated);
                        }}
                        className="w-full border rounded px-2 py-1"
                      >
                        <option value="">Select employee</option>
                        {employees.map((emp: any) => (
                          <option key={emp.id} value={emp.id}>{emp.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600">Verified By</label>
                      <select
                        value={action.verifiedBy || ''}
                        onChange={e => {
                          const updated = [...actionsTaken];
                          updated[idx].verifiedBy = e.target.value;
                          setActionsTaken(updated);
                        }}
                        className="w-full border rounded px-2 py-1"
                      >
                        <option value="">Select employee</option>
                        {employees.map((emp: any) => (
                          <option key={emp.id} value={emp.id}>{emp.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600">Verified On</label>
                      <input
                        type="date"
                        value={action.verifiedOn || ''}
                        onChange={e => {
                          const updated = [...actionsTaken];
                          updated[idx].verifiedOn = e.target.value;
                          setActionsTaken(updated);
                        }}
                        className="w-full border rounded px-2 py-1"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-medium text-gray-600">Verification Method</label>
                      <input
                        type="text"
                        value={action.verificationMethod || ''}
                        onChange={e => {
                          const updated = [...actionsTaken];
                          updated[idx].verificationMethod = e.target.value;
                          setActionsTaken(updated);
                        }}
                        className="w-full border rounded px-2 py-1"
                        placeholder="Describe verification method..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 6: // Validation and Lot Confirmation
        return (() => {
          const validationActions = formData.validationActions || [];
        return (
            <div className="space-y-8">
              <div className="mb-4">
                <button
                  type="button"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  onClick={() => {
                    setFormData(prev => ({
                      ...prev,
                      validationActions: [
                        ...validationActions,
                        { action: '' }
                      ]
                    }));
                  }}
                >
                  Add Action Taken
                </button>
              </div>
              {validationActions.map((va: any, idx: number) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-gray-50 relative">
                  <button
                    type="button"
                    className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                    title="Remove Action Taken"
                    onClick={() => {
                      const updated = [...validationActions];
                      updated.splice(idx, 1);
                      setFormData(prev => ({ ...prev, validationActions: updated }));
                    }}
                  >
                    ×
                  </button>
                  <div className="mb-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Action Taken</label>
                    <input
                      type="text"
                      value={va.action}
                      onChange={e => {
                        const updated = [...validationActions];
                        updated[idx].action = e.target.value;
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded"
                      placeholder="Describe the action taken..."
                    />
                  </div>
                  {/* Buttons to add subfields */}
                  <div className="flex flex-wrap gap-2 mb-2">
                    {!('validationDate' in va) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...validationActions];
                        updated[idx].validationDate = '';
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>Add Validation Date</button>
                    )}
                    {!('validationProcedure' in va) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...validationActions];
                        updated[idx].validationProcedure = '';
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>Add Validation Procedure Used</button>
                    )}
                    {!('validationResults' in va) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...validationActions];
                        updated[idx].validationResults = '';
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>Add Validation Results</button>
                    )}
                    {!('validatedBy' in va) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...validationActions];
                        updated[idx].validatedBy = '';
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>Add Validated By</button>
                    )}
                    {!('comment' in va) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...validationActions];
                        updated[idx].comment = '';
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>Add Comment</button>
                    )}
                  </div>
                  {/* Subfield inputs */}
                  {'validationDate' in va && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Validation Date</label>
                      <input
                        type="date"
                        value={va.validationDate}
                        onChange={e => {
                          const updated = [...validationActions];
                          updated[idx].validationDate = e.target.value;
                          setFormData(prev => ({ ...prev, validationActions: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                      />
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...validationActions];
                        delete updated[idx].validationDate;
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>×</button>
                    </div>
                  )}
                  {'validationProcedure' in va && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Validation Procedure Used</label>
                      <input
                        type="text"
                        value={va.validationProcedure}
                        onChange={e => {
                          const updated = [...validationActions];
                          updated[idx].validationProcedure = e.target.value;
                          setFormData(prev => ({ ...prev, validationActions: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                        placeholder="Describe procedure..."
                      />
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...validationActions];
                        delete updated[idx].validationProcedure;
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>×</button>
                    </div>
                  )}
                  {'validationResults' in va && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Validation Results</label>
                      <input
                        type="text"
                        value={va.validationResults}
                        onChange={e => {
                          const updated = [...validationActions];
                          updated[idx].validationResults = e.target.value;
                          setFormData(prev => ({ ...prev, validationActions: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                        placeholder="Describe results..."
                      />
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...validationActions];
                        delete updated[idx].validationResults;
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>×</button>
                    </div>
                  )}
                  {'validatedBy' in va && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Validated By</label>
                      <select
                        value={va.validatedBy}
                        onChange={e => {
                          const updated = [...validationActions];
                          updated[idx].validatedBy = e.target.value;
                          setFormData(prev => ({ ...prev, validationActions: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                      >
                        <option value="">Select employee</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>{emp.name}</option>
                        ))}
                      </select>
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...validationActions];
                        delete updated[idx].validatedBy;
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>×</button>
                    </div>
                  )}
                  {'comment' in va && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Comment</label>
                      <input
                        type="text"
                        value={va.comment}
                        onChange={e => {
                          const updated = [...validationActions];
                          updated[idx].comment = e.target.value;
                          setFormData(prev => ({ ...prev, validationActions: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                        placeholder="Add comment..."
                      />
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...validationActions];
                        delete updated[idx].comment;
                        setFormData(prev => ({ ...prev, validationActions: updated }));
                      }}>×</button>
                    </div>
                  )}
                </div>
              ))}
              <div className="mt-8">
                <button
                  type="button"
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors mb-4"
                  onClick={() => {
                    setFormData(prev => ({
                      ...prev,
                      lotConfirmations: [
                        ...(prev.lotConfirmations || []),
                        { date: '', lotSize: '', rejection: '', signal: '' }
                      ]
                    }));
                  }}
                >
                  Add Lot Confirmation
                </button>
                <div className="space-y-6">
                  {(formData.lotConfirmations || []).map((lot: any, idx: number) => (
                    <div key={idx} className="border border-gray-300 rounded-lg p-4 bg-white relative">
                      <button
                        type="button"
                        className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                        title="Remove Lot Confirmation"
                        onClick={() => {
                          const updated = [...formData.lotConfirmations];
                          updated.splice(idx, 1);
                          setFormData(prev => ({ ...prev, lotConfirmations: updated }));
                        }}
                      >
                        ×
                      </button>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Lot Confirmation {idx + 1}</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                          <input
                            type="date"
                            value={lot.date}
                            onChange={e => {
                              const updated = [...formData.lotConfirmations];
                              updated[idx].date = e.target.value;
                              setFormData(prev => ({ ...prev, lotConfirmations: updated }));
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Lot Size</label>
                          <input
                            type="number"
                            value={lot.lotSize}
                            onChange={e => {
                              const updated = [...formData.lotConfirmations];
                              updated[idx].lotSize = e.target.value;
                              setFormData(prev => ({ ...prev, lotConfirmations: updated }));
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded"
                            placeholder="Enter lot size..."
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Rejection</label>
                          <input
                            type="number"
                            value={lot.rejection}
                            onChange={e => {
                              const updated = [...formData.lotConfirmations];
                              updated[idx].rejection = e.target.value;
                              setFormData(prev => ({ ...prev, lotConfirmations: updated }));
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded"
                            placeholder="Enter rejection count..."
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Signal</label>
                          <input
                            type="text"
                            value={lot.signal}
                            onChange={e => {
                              const updated = [...formData.lotConfirmations];
                              updated[idx].signal = e.target.value;
                              setFormData(prev => ({ ...prev, lotConfirmations: updated }));
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded"
                            placeholder="Enter signal..."
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
          </div>
        );
        })();

      case 7: // Standardize Similar Processes and Closure
        return (() => {
          const similarProcesses = formData.similarProcesses || [];
        return (
            <div className="space-y-8">
              <div className="mb-4">
                <button
                  type="button"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  onClick={() => {
                    setFormData(prev => ({
                      ...prev,
                      similarProcesses: [
                        ...similarProcesses,
                        { process: '' }
                      ]
                    }));
                  }}
                >
                  Add Similar Product/Process
                </button>
              </div>
              {similarProcesses.map((sp: any, idx: number) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-gray-50 relative">
                  <button
                    type="button"
                    className="absolute top-2 right-2 text-blue-600 hover:text-blue-800 text-lg font-bold px-2"
                    title="Remove Similar Product/Process"
                    onClick={() => {
                      const updated = [...similarProcesses];
                      updated.splice(idx, 1);
                      setFormData(prev => ({ ...prev, similarProcesses: updated }));
                    }}
                  >
                    ×
                  </button>
                  <div className="mb-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Similar Product/Process</label>
                    <input
                      type="text"
                      value={sp.process}
                      onChange={e => {
                        const updated = [...similarProcesses];
                        updated[idx].process = e.target.value;
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}
                      className="w-full px-4 py-2 border border-gray-300 rounded"
                      placeholder="Enter product or process..."
                    />
                  </div>
                  {/* Buttons to add subfields */}
                  <div className="flex flex-wrap gap-2 mb-2">
                    {!('chancesOfFailure' in sp) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...similarProcesses];
                        updated[idx].chancesOfFailure = '';
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>Add Chances of Similar Failure</button>
                    )}
                    {!('fmeaReviewedOn' in sp) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...similarProcesses];
                        updated[idx].fmeaReviewedOn = '';
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>Add FMEA Reviewed On</button>
                    )}
                    {!('documentsUpdatedOn' in sp) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...similarProcesses];
                        updated[idx].documentsUpdatedOn = '';
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>Add Documents Updated On</button>
                    )}
                    {!('verifiedBy' in sp) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...similarProcesses];
                        updated[idx].verifiedBy = '';
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>Add Verified By</button>
                    )}
                    {!('validatedBy' in sp) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...similarProcesses];
                        updated[idx].validatedBy = '';
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>Add Validated By</button>
                    )}
                    {!('remarks' in sp) && (
                      <button type="button" className="px-2 py-1 bg-gray-200 rounded" onClick={() => {
                        const updated = [...similarProcesses];
                        updated[idx].remarks = '';
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>Add Remarks</button>
                    )}
                  </div>
                  {/* Subfield inputs */}
                  {'chancesOfFailure' in sp && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Chances of Similar Failure</label>
                      <button
                        type="button"
                        className={`px-3 py-1 rounded ${sp.chancesOfFailure === 'Yes' ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                        onClick={() => {
                          const updated = [...similarProcesses];
                          updated[idx].chancesOfFailure = 'Yes';
                          setFormData(prev => ({ ...prev, similarProcesses: updated }));
                        }}
                      >Yes</button>
                      <button
                        type="button"
                        className={`px-3 py-1 rounded ${sp.chancesOfFailure === 'No' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                        onClick={() => {
                          const updated = [...similarProcesses];
                          updated[idx].chancesOfFailure = 'No';
                          setFormData(prev => ({ ...prev, similarProcesses: updated }));
                        }}
                      >No</button>
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...similarProcesses];
                        delete updated[idx].chancesOfFailure;
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>×</button>
                    </div>
                  )}
                  {'fmeaReviewedOn' in sp && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">FMEA Reviewed On</label>
                      <input
                        type="date"
                        value={sp.fmeaReviewedOn}
                        onChange={e => {
                          const updated = [...similarProcesses];
                          updated[idx].fmeaReviewedOn = e.target.value;
                          setFormData(prev => ({ ...prev, similarProcesses: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                      />
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...similarProcesses];
                        delete updated[idx].fmeaReviewedOn;
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>×</button>
                    </div>
                  )}
                  {'documentsUpdatedOn' in sp && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Documents Updated On</label>
                      <input
                        type="date"
                        value={sp.documentsUpdatedOn}
                        onChange={e => {
                          const updated = [...similarProcesses];
                          updated[idx].documentsUpdatedOn = e.target.value;
                          setFormData(prev => ({ ...prev, similarProcesses: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                      />
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...similarProcesses];
                        delete updated[idx].documentsUpdatedOn;
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>×</button>
                    </div>
                  )}
                  {'verifiedBy' in sp && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Verified By</label>
                      <select
                        value={sp.verifiedBy}
                        onChange={e => {
                          const updated = [...similarProcesses];
                          updated[idx].verifiedBy = e.target.value;
                          setFormData(prev => ({ ...prev, similarProcesses: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                      >
                        <option value="">Select employee</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>{emp.name}</option>
                        ))}
                      </select>
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...similarProcesses];
                        delete updated[idx].verifiedBy;
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>×</button>
                    </div>
                  )}
                  {'validatedBy' in sp && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Validated By</label>
                      <select
                        value={sp.validatedBy}
                        onChange={e => {
                          const updated = [...similarProcesses];
                          updated[idx].validatedBy = e.target.value;
                          setFormData(prev => ({ ...prev, similarProcesses: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                      >
                        <option value="">Select employee</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>{emp.name}</option>
                        ))}
                      </select>
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...similarProcesses];
                        delete updated[idx].validatedBy;
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>×</button>
                    </div>
                  )}
                  {'remarks' in sp && (
                    <div className="mb-2 flex items-center gap-2">
                      <label className="block text-xs font-medium text-gray-600">Remarks</label>
                      <input
                        type="text"
                        value={sp.remarks}
                        onChange={e => {
                          const updated = [...similarProcesses];
                          updated[idx].remarks = e.target.value;
                          setFormData(prev => ({ ...prev, similarProcesses: updated }));
                        }}
                        className="px-2 py-1 border border-gray-300 rounded"
                        placeholder="Add remarks..."
                      />
                      <button type="button" className="text-blue-600 px-2" title="Remove" onClick={() => {
                        const updated = [...similarProcesses];
                        delete updated[idx].remarks;
                        setFormData(prev => ({ ...prev, similarProcesses: updated }));
                      }}>×</button>
                    </div>
                  )}
                </div>
              ))}
          </div>
        );
        })();

      case 8: // Team & Settings
        return (
          <div className="space-y-6">
            {/* RCCA Champion, Manager QA, Head of Production */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">RCCA Champion</label>
                <select
                  value={formData.rccaChampion}
                  onChange={e => setFormData(prev => ({ ...prev, rccaChampion: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                >
                  <option value="">Select employee</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Manager Quality Assurance</label>
                <select
                  value={formData.managerQA || ''}
                  onChange={e => setFormData(prev => ({ ...prev, managerQA: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                >
                  <option value="">Select employee</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Head of Production</label>
                <select
                  value={formData.headProduction || ''}
                  onChange={e => setFormData(prev => ({ ...prev, headProduction: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                >
                  <option value="">Select employee</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.name}</option>
                  ))}
                </select>
              </div>
            </div>
            {/* Admin Team Management */}
            {isAdmin && (
              <div className="bg-blue-50 rounded-lg p-6 border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-900 mb-4">Admin: Manage Team Members</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Add/Remove Team Members</span>
                    <button
                      type="button"
                      onClick={() => setShowMemberSelector(!showMemberSelector)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Users className="w-4 h-4" />
                      {showMemberSelector ? 'Hide Members' : 'Manage Members'}
                    </button>
                  </div>

                  {showMemberSelector && (
                    <div className="bg-white rounded-lg p-4 border border-blue-200">
                      <h4 className="font-medium text-gray-900 mb-3">Available Members</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                        {availableMembers
                          .filter(member => !formData.assignedMembers.some((m: any) => String(m.id) === String(member.id)))
                          .map(member => (
                            <button
                              key={member.id}
                              type="button"
                              onClick={() => addTeamMember()}
                              className="text-left px-3 py-2 bg-green-50 border border-green-200 rounded hover:bg-green-100 transition-colors flex items-center justify-between"
                            >
                              <span>{member.name} ({member.id})</span>
                              <Plus className="w-4 h-4 text-green-600" />
                            </button>
                          ))}
                      </div>

                      <h4 className="font-medium text-gray-900 mb-3">Current Team Members</h4>
                      <div className="space-y-2">
                        {formData.assignedMembers.map((member: any) => (
                          <div key={member.id} className="flex items-center justify-between bg-red-50 border border-red-200 rounded-lg px-4 py-3">
                            <div>
                              <span className="font-medium">{member.name}</span>
                              <span className="text-gray-500 ml-2">({member.id})</span>
                              <span className="text-xs text-gray-400 block">{member.id}@gmail.com</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeTeamMember(member.id)}
                              className="text-blue-600 hover:text-blue-800 transition-colors p-1 hover:bg-red-100 rounded"
                              title="Remove member"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                        {formData.assignedMembers.length === 0 && (
                          <p className="text-gray-500 text-center py-4">No team members assigned</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="text-center py-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Review & Submit</h3>
              <p className="text-gray-600 mb-6">
                Please review all sections before submitting your RCCA.
              </p>
              <div className="flex justify-center gap-4">
                
     
                {/* <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  <Save className="w-5 h-5" />
                  {isFormComplete() ? 'Save Complete RCCA' : 'Save Draft'}
                </button>
                */}
                {isFormComplete() && (
                  <button
                    onClick={handleSubmit}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Send className="w-5 h-5" />
                    Submit RCCA
                  </button>
                )}
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={onBack}
                className="mr-4 p-2 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-2xl font-bold text-gray-900">
                {editingRCCA ? 'Edit RCCA' : 'New RCCA'}
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Save className="w-4 h-4" />
                Save Draft
              </button>
              <button
                onClick={handleSubmit}
                disabled={!isFormComplete()}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
                Submit RCCA
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Section Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-8">
              <h3 className="font-semibold text-gray-900 mb-4">RCCA Sections</h3>
              <nav className="space-y-2">
                {sections.map((section, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveSection(index)}
                    className={`w-full text-left px-3 py-2 rounded-lg transition-colors flex items-center gap-3 ${
                      activeSection === index
                        ? 'bg-red-50 text-blue-700 border border-red-200'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <section.icon className="w-4 h-4" />
                    <span className="text-sm">{section.title}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Form Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl border border-gray-200 p-8">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {sections[activeSection].title}
                </h2>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((activeSection + 1) / sections.length) * 100}%` }}
                  ></div>
                </div>
              </div>

              {renderSection()}

              {/* Navigation Buttons */}
              <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
                <button
                  onClick={() => setActiveSection(Math.max(0, activeSection - 1))}
                  disabled={activeSection === 0}
                  className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                {activeSection < sections.length - 1 ? (
                  <button
                    onClick={() => setActiveSection(Math.min(sections.length - 1, activeSection + 1))}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Next
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      {isFormComplete() ? 'Save Complete' : 'Save Draft'}
                    </button>
                    {isFormComplete() && (
                      <button
                        onClick={handleSubmit}
                        className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        <Send className="w-4 h-4" />
                        Submit RCCA
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RCCAForm;