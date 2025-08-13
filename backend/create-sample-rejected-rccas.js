const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rcca_db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const RCCA = require('./models/RCCA');

async function createSampleRejectedRCCAs() {
  try {
    console.log('Creating sample rejected RCCA records...');
    
    // Clear existing rejected records
    await RCCA.deleteMany({ status: 'Rejected' });
    console.log('Cleared existing rejected records');
    
    // Enhanced sample rejected RCCA data with varying counts for different bar heights
    const sampleRejectedRCCAs = [
      // c001 - Sohaib: 3 rejected RCCAs (assigned to DPL 1)
      {
        notificationNumber: 'REJECTED-001',
        sapEquipment: 'Equipment X',
        problemDescription: 'Quality issue with product Y',
        status: 'Rejected',
        createdBy: 'c001',
        createdAt: new Date('2024-01-25'),
        factoryName: 'DPL 1',
        department: 'Quality Control',
        errorCategory: 'Quality Issue',
        rejectionReason: 'Insufficient documentation'
      },
      {
        notificationNumber: 'REJECTED-002',
        sapEquipment: 'Equipment Y',
        problemDescription: 'Machine malfunction',
        status: 'Rejected',
        createdBy: 'c001',
        createdAt: new Date('2024-01-26'),
        factoryName: 'DPL 1',
        department: 'Production',
        errorCategory: 'Equipment Failure',
        rejectionReason: 'Incomplete analysis'
      },
      {
        notificationNumber: 'REJECTED-003',
        sapEquipment: 'Equipment Z',
        problemDescription: 'Safety concern',
        status: 'Rejected',
        createdBy: 'c001',
        createdAt: new Date('2024-01-27'),
        factoryName: 'DPL 1',
        department: 'Safety',
        errorCategory: 'Safety Issue',
        rejectionReason: 'Inadequate safety measures'
      },
      
      // c002 - Farjad: 1 rejected RCCA (assigned to DPL 2)
      {
        notificationNumber: 'REJECTED-004',
        sapEquipment: 'Equipment W',
        problemDescription: 'Process improvement needed',
        status: 'Rejected',
        createdBy: 'c002',
        createdAt: new Date('2024-01-28'),
        factoryName: 'DPL 2',
        department: 'Engineering',
        errorCategory: 'Process Improvement',
        rejectionReason: 'Not feasible'
      },
      
      // c003 - Aqsa: 4 rejected RCCAs (assigned to URIL)
      {
        notificationNumber: 'REJECTED-005',
        sapEquipment: 'Equipment V',
        problemDescription: 'Maintenance required',
        status: 'Rejected',
        createdBy: 'c003',
        createdAt: new Date('2024-01-29'),
        factoryName: 'URIL',
        department: 'Maintenance',
        errorCategory: 'Maintenance',
        rejectionReason: 'Cost too high'
      },
      {
        notificationNumber: 'REJECTED-006',
        sapEquipment: 'Equipment U',
        problemDescription: 'Quality control issue',
        status: 'Rejected',
        createdBy: 'c003',
        createdAt: new Date('2024-01-30'),
        factoryName: 'URIL',
        department: 'Quality Control',
        errorCategory: 'Quality Issue',
        rejectionReason: 'Standards not met'
      },
      {
        notificationNumber: 'REJECTED-007',
        sapEquipment: 'Equipment T',
        problemDescription: 'Production delay',
        status: 'Rejected',
        createdBy: 'c003',
        createdAt: new Date('2024-01-31'),
        factoryName: 'URIL',
        department: 'Production',
        errorCategory: 'Production Issue',
        rejectionReason: 'Timeline unrealistic'
      },
      {
        notificationNumber: 'REJECTED-008',
        sapEquipment: 'Equipment S',
        problemDescription: 'Safety violation',
        status: 'Rejected',
        createdBy: 'c003',
        createdAt: new Date('2024-02-01'),
        factoryName: 'URIL',
        department: 'Safety',
        errorCategory: 'Safety Issue',
        rejectionReason: 'Safety protocols violated'
      },
      
      // c004 - Laraib: 2 rejected RCCAs (assigned to DPL 1)
      {
        notificationNumber: 'REJECTED-009',
        sapEquipment: 'Equipment R',
        problemDescription: 'Equipment failure',
        status: 'Rejected',
        createdBy: 'c004',
        createdAt: new Date('2024-02-02'),
        factoryName: 'DPL 1',
        department: 'Maintenance',
        errorCategory: 'Equipment Failure',
        rejectionReason: 'Warranty expired'
      },
      {
        notificationNumber: 'REJECTED-010',
        sapEquipment: 'Equipment Q',
        problemDescription: 'Process inefficiency',
        status: 'Rejected',
        createdBy: 'c004',
        createdAt: new Date('2024-02-03'),
        factoryName: 'DPL 1',
        department: 'Engineering',
        errorCategory: 'Process Improvement',
        rejectionReason: 'ROI too low'
      },
      
      // c005 - Zeeshan: 5 rejected RCCAs (assigned to DPL 2)
      {
        notificationNumber: 'REJECTED-011',
        sapEquipment: 'Equipment P',
        problemDescription: 'Quality defect',
        status: 'Rejected',
        createdBy: 'c005',
        createdAt: new Date('2024-02-04'),
        factoryName: 'DPL 2',
        department: 'Quality Control',
        errorCategory: 'Quality Issue',
        rejectionReason: 'Defect rate too high'
      },
      {
        notificationNumber: 'REJECTED-012',
        sapEquipment: 'Equipment O',
        problemDescription: 'Machine breakdown',
        status: 'Rejected',
        createdBy: 'c005',
        createdAt: new Date('2024-02-05'),
        factoryName: 'DPL 2',
        department: 'Maintenance',
        errorCategory: 'Equipment Failure',
        rejectionReason: 'Maintenance schedule conflict'
      },
      {
        notificationNumber: 'REJECTED-013',
        sapEquipment: 'Equipment N',
        problemDescription: 'Safety incident',
        status: 'Rejected',
        createdBy: 'c005',
        createdAt: new Date('2024-02-06'),
        factoryName: 'DPL 2',
        department: 'Safety',
        errorCategory: 'Safety Issue',
        rejectionReason: 'Investigation incomplete'
      },
      {
        notificationNumber: 'REJECTED-014',
        sapEquipment: 'Equipment M',
        problemDescription: 'Production bottleneck',
        status: 'Rejected',
        createdBy: 'c005',
        createdAt: new Date('2024-02-07'),
        factoryName: 'DPL 2',
        department: 'Production',
        errorCategory: 'Production Issue',
        rejectionReason: 'Capacity constraints'
      },
      {
        notificationNumber: 'REJECTED-015',
        sapEquipment: 'Equipment L',
        problemDescription: 'Process optimization',
        status: 'Rejected',
        createdBy: 'c005',
        createdAt: new Date('2024-02-08'),
        factoryName: 'DPL 2',
        department: 'Engineering',
        errorCategory: 'Process Improvement',
        rejectionReason: 'Complexity too high'
      },
      
      // c006 - Anas: 1 rejected RCCA (assigned to URIL)
      {
        notificationNumber: 'REJECTED-016',
        sapEquipment: 'Equipment K',
        problemDescription: 'Quality control failure',
        status: 'Rejected',
        createdBy: 'c006',
        createdAt: new Date('2024-02-09'),
        factoryName: 'URIL',
        department: 'Quality Control',
        errorCategory: 'Quality Issue',
        rejectionReason: 'Standards not maintained'
      },
      
      // c007 - Kamran: 3 rejected RCCAs (assigned to DPL 1)
      {
        notificationNumber: 'REJECTED-017',
        sapEquipment: 'Equipment J',
        problemDescription: 'Equipment malfunction',
        status: 'Rejected',
        createdBy: 'c007',
        createdAt: new Date('2024-02-10'),
        factoryName: 'DPL 1',
        department: 'Maintenance',
        errorCategory: 'Equipment Failure',
        rejectionReason: 'Parts unavailable'
      },
      {
        notificationNumber: 'REJECTED-018',
        sapEquipment: 'Equipment I',
        problemDescription: 'Safety hazard',
        status: 'Rejected',
        createdBy: 'c007',
        createdAt: new Date('2024-02-11'),
        factoryName: 'DPL 1',
        department: 'Safety',
        errorCategory: 'Safety Issue',
        rejectionReason: 'Risk assessment incomplete'
      },
      {
        notificationNumber: 'REJECTED-019',
        sapEquipment: 'Equipment H',
        problemDescription: 'Production issue',
        status: 'Rejected',
        createdBy: 'c007',
        createdAt: new Date('2024-02-12'),
        factoryName: 'DPL 1',
        department: 'Production',
        errorCategory: 'Production Issue',
        rejectionReason: 'Resource constraints'
      },
      
      // c008 - Muneeb: 2 rejected RCCAs (assigned to DPL 2)
      {
        notificationNumber: 'REJECTED-020',
        sapEquipment: 'Equipment G',
        problemDescription: 'Quality problem',
        status: 'Rejected',
        createdBy: 'c008',
        createdAt: new Date('2024-02-13'),
        factoryName: 'DPL 2',
        department: 'Quality Control',
        errorCategory: 'Quality Issue',
        rejectionReason: 'Specifications unclear'
      },
      {
        notificationNumber: 'REJECTED-021',
        sapEquipment: 'Equipment F',
        problemDescription: 'Process issue',
        status: 'Rejected',
        createdBy: 'c008',
        createdAt: new Date('2024-02-14'),
        factoryName: 'DPL 2',
        department: 'Engineering',
        errorCategory: 'Process Improvement',
        rejectionReason: 'Implementation too complex'
      },
      
      // c009 - Ayesha: 4 rejected RCCAs (assigned to URIL)
      {
        notificationNumber: 'REJECTED-022',
        sapEquipment: 'Equipment E',
        problemDescription: 'Equipment failure',
        status: 'Rejected',
        createdBy: 'c009',
        createdAt: new Date('2024-02-15'),
        factoryName: 'URIL',
        department: 'Maintenance',
        errorCategory: 'Equipment Failure',
        rejectionReason: 'Budget exceeded'
      },
      {
        notificationNumber: 'REJECTED-023',
        sapEquipment: 'Equipment D',
        problemDescription: 'Safety concern',
        status: 'Rejected',
        createdBy: 'c009',
        createdAt: new Date('2024-02-16'),
        factoryName: 'URIL',
        department: 'Safety',
        errorCategory: 'Safety Issue',
        rejectionReason: 'Safety protocols not followed'
      },
      {
        notificationNumber: 'REJECTED-024',
        sapEquipment: 'Equipment C',
        problemDescription: 'Production delay',
        status: 'Rejected',
        createdBy: 'c009',
        createdAt: new Date('2024-02-17'),
        factoryName: 'URIL',
        department: 'Production',
        errorCategory: 'Production Issue',
        rejectionReason: 'Schedule conflict'
      },
      {
        notificationNumber: 'REJECTED-025',
        sapEquipment: 'Equipment B',
        problemDescription: 'Quality issue',
        status: 'Rejected',
        createdBy: 'c009',
        createdAt: new Date('2024-02-18'),
        factoryName: 'URIL',
        department: 'Quality Control',
        errorCategory: 'Quality Issue',
        rejectionReason: 'Quality standards not met'
      },
      
      // c010 - Ahsan: 1 rejected RCCA (assigned to DPL 1)
      {
        notificationNumber: 'REJECTED-026',
        sapEquipment: 'Equipment A',
        problemDescription: 'Maintenance required',
        status: 'Rejected',
        createdBy: 'c010',
        createdAt: new Date('2024-02-19'),
        factoryName: 'DPL 1',
        department: 'Maintenance',
        errorCategory: 'Maintenance',
        rejectionReason: 'Maintenance window unavailable'
      }
    ];
    
    // Insert sample rejected records
    const result = await RCCA.insertMany(sampleRejectedRCCAs);
    console.log(`Created ${result.length} sample rejected RCCA records`);
    
    // Verify the distribution
    const factories = ['DPL 1', 'DPL 2', 'URIL'];
    for (const factory of factories) {
      const count = await RCCA.countDocuments({ status: 'Rejected', factoryName: factory });
      console.log(`${factory}: ${count} rejected records`);
    }
    
    // Show error category distribution
    const errorCategories = ['Quality Issue', 'Equipment Failure', 'Safety Issue', 'Production Issue', 'Process Improvement', 'Maintenance'];
    for (const category of errorCategories) {
      const count = await RCCA.countDocuments({ status: 'Rejected', errorCategory: category });
      console.log(`${category}: ${count} rejected records`);
    }
    
    // Show employee distribution
    const employees = ['c001', 'c002', 'c003', 'c004', 'c005', 'c006', 'c007', 'c008', 'c009', 'c010'];
    for (const employee of employees) {
      const count = await RCCA.countDocuments({ status: 'Rejected', createdBy: employee });
      console.log(`${employee}: ${count} rejected records`);
    }
    
    console.log('Sample rejected RCCA records created successfully!');
    
  } catch (error) {
    console.error('Error creating sample rejected RCCAs:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the creation
createSampleRejectedRCCAs(); 