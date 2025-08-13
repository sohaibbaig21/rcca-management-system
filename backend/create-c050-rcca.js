const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rcca-db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const PendingRCCA = require('./models/PendingRCCA');
const RCCA = require('./models/RCCA');

async function createC050RCCA() {
  try {
    console.log('Creating RCCA for c050...');
    
    // Create a sample RCCA for c050 (incomplete/draft)
    const c050RCCA = {
      notificationNumber: 'RCCA-C050-001',
      sapEquipment: 'Production Line A',
      whereHappened: 'Assembly Station 3',
      problemNoticedDate: '2024-01-15',
      problemNoticedTime: '14:30',
      problemNoticedShift: 'Day Shift',
      reportedDate: '2024-01-15',
      reportedTime: '15:00',
      numberOfLots: '5',
      totalQuantity: '1000',
      piecesAffected: '150',
      videoLink: '',
      rccaChampion: 'c050',
      championEmail: 'c050@company.com',
      otherResources: 'Quality team, Maintenance team',
      problemDescription: 'Inconsistent product quality in final assembly stage',
      beforeImages: [],
      afterImages: [],
      assignedMembers: [
        { id: 'c051', name: 'c051', department: 'Quality' },
        { id: 'c052', name: 'c052', department: 'Maintenance' },
        { id: 'c053', name: 'c053', department: 'Production' }
      ],
      immediateActions: 'Temporary quality check implemented',
      customerSorting: 'Customer sorting in place',
      customerRework: 'Customer rework process initiated',
      manufacturerSorting: 'Manufacturer sorting implemented',
      manufacturerRework: 'Manufacturer rework process started',
      shipAudit: 'Ship audit completed',
      rootCauseAnalysis: {
        failureModes: [
          'Equipment calibration issue',
          'Operator training gap',
          'Process parameter variation'
        ]
      },
      correctiveActions: 'Equipment recalibration and operator retraining planned',
      preventiveActions: 'Regular calibration schedule and training program established',
      verification: 'Verification process to be implemented',
      followUp: 'Monthly review meetings scheduled',
      causesEffects: 'Multiple factors contributing to quality issues',
      department: 'Production',
      priority: 'High',
      status: 'Draft', // This is incomplete
      createdBy: 'c050',
      createdAt: new Date('2024-01-15T10:00:00Z'),
      updatedAt: new Date('2024-01-15T10:00:00Z'),
      mentionProblem: 'Quality inconsistency in final assembly',
      customerName: 'Major Customer A',
      factoryName: 'DPL 1',
      errorCategory: 'Human Error',
      pictureAvail: true,
      championDepartment: 'Production',
      customerActions: [],
      implementedBy: '',
      verifiedBy: '',
      manufacturerActions: [],
      manufacturerImplementedBy: '',
      manufacturerVerifiedBy: '',
      inTransitActions: [],
      inTransitImplementedBy: '',
      inTransitVerifiedBy: '',
      causeEffectDetails: {
        'Man': ['Operator training insufficient'],
        'Machine': ['Equipment calibration needed'],
        'Material': ['Material variation'],
        'Method': ['Process parameters not standardized'],
        'Measure': ['Quality measurement inconsistent']
      },
      permanentActions: [],
      similarProcesses: [],
      managerQA: '',
      headProduction: '',
      headQuality: '',
      editingPermissions: {
        creator: 'c050',
        teamMembers: ['c051', 'c052', 'c053'],
        admins: [],
        lastUpdated: new Date()
      }
    };
    
    // Save to pending collection (since it's a draft)
    const pendingRcca = new PendingRCCA(c050RCCA);
    await pendingRcca.save();
    
    console.log('Created RCCA for c050 with ID:', pendingRcca._id);
    console.log('RCCA Details:');
    console.log('- Title:', c050RCCA.mentionProblem);
    console.log('- Status:', c050RCCA.status);
    console.log('- Created by:', c050RCCA.createdBy);
    console.log('- Team members:', c050RCCA.assignedMembers.map(m => m.name).join(', '));
    console.log('- Start date:', c050RCCA.createdAt);
    console.log('- Factory:', c050RCCA.factoryName);
    console.log('- Department:', c050RCCA.department);
    
    console.log('RCCA for c050 created successfully!');
    
  } catch (error) {
    console.error('Error creating RCCA for c050:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the creation
createC050RCCA(); 