const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rcca_db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const PendingRCCA = require('./models/PendingRCCA');

async function createSamplePendingRCCAs() {
  try {
    console.log('Creating sample pending RCCA records...');
    
    // Clear existing pending records
    await PendingRCCA.deleteMany({});
    console.log('Cleared existing pending records');
    
    // Enhanced sample pending RCCA data with varying counts for different bar heights
    const samplePendingRCCAs = [
      // c001 - Sohaib: 3 pending RCCAs
      {
        notificationNumber: 'PENDING-001',
        sapEquipment: 'Equipment X',
        problemDescription: 'Quality issue with product Y',
        status: 'Submitted',
        createdBy: 'c001',
        createdAt: new Date('2024-01-25'),
        factoryName: 'DPL 1',
        department: 'Quality Control',
        errorCategory: 'Quality Issue'
      },
      {
        notificationNumber: 'PENDING-002',
        sapEquipment: 'Equipment Y',
        problemDescription: 'Machine malfunction',
        status: 'Submitted',
        createdBy: 'c001',
        createdAt: new Date('2024-01-26'),
        factoryName: 'DPL 2',
        department: 'Production',
        errorCategory: 'Equipment Failure'
      },
      {
        notificationNumber: 'PENDING-003',
        sapEquipment: 'Equipment Z',
        problemDescription: 'Safety concern',
        status: 'Draft',
        createdBy: 'c001',
        createdAt: new Date('2024-01-27'),
        factoryName: 'URIL',
        department: 'Safety',
        errorCategory: 'Safety Issue'
      },
      
      // c002 - Farjad: 1 pending RCCA
      {
        notificationNumber: 'PENDING-004',
        sapEquipment: 'Equipment W',
        problemDescription: 'Process improvement needed',
        status: 'Submitted',
        createdBy: 'c002',
        createdAt: new Date('2024-01-28'),
        factoryName: 'DPL 1',
        department: 'Engineering',
        errorCategory: 'Process Improvement'
      },
      
      // c003 - Aqsa: 4 pending RCCAs
      {
        notificationNumber: 'PENDING-005',
        sapEquipment: 'Equipment V',
        problemDescription: 'Maintenance required',
        status: 'Draft',
        createdBy: 'c003',
        createdAt: new Date('2024-01-29'),
        factoryName: 'DPL 2',
        department: 'Maintenance',
        errorCategory: 'Maintenance'
      },
      {
        notificationNumber: 'PENDING-006',
        sapEquipment: 'Equipment A',
        problemDescription: 'Material handling issue',
        status: 'Submitted',
        createdBy: 'c003',
        createdAt: new Date('2024-01-30'),
        factoryName: 'URIL',
        department: 'Logistics',
        errorCategory: 'Material Handling'
      },
      {
        notificationNumber: 'PENDING-007',
        sapEquipment: 'Equipment B',
        problemDescription: 'Packaging defect',
        status: 'Submitted',
        createdBy: 'c003',
        createdAt: new Date('2024-01-31'),
        factoryName: 'DPL 1',
        department: 'Packaging',
        errorCategory: 'Packaging Issue'
      },
      {
        notificationNumber: 'PENDING-008',
        sapEquipment: 'Equipment C',
        problemDescription: 'Temperature control problem',
        status: 'Draft',
        createdBy: 'c003',
        createdAt: new Date('2024-02-01'),
        factoryName: 'DPL 2',
        department: 'Quality Control',
        errorCategory: 'Environmental Control'
      },
      
      // c004 - Laraib: 2 pending RCCAs
      {
        notificationNumber: 'PENDING-009',
        sapEquipment: 'Equipment D',
        problemDescription: 'Calibration needed',
        status: 'Submitted',
        createdBy: 'c004',
        createdAt: new Date('2024-02-02'),
        factoryName: 'URIL',
        department: 'Quality Control',
        errorCategory: 'Calibration'
      },
      {
        notificationNumber: 'PENDING-010',
        sapEquipment: 'Equipment E',
        problemDescription: 'Documentation update required',
        status: 'Submitted',
        createdBy: 'c004',
        createdAt: new Date('2024-02-03'),
        factoryName: 'DPL 1',
        department: 'Documentation',
        errorCategory: 'Documentation'
      },
      
      // c005 - Zeeshan: 5 pending RCCAs
      {
        notificationNumber: 'PENDING-011',
        sapEquipment: 'Equipment F',
        problemDescription: 'Training need identified',
        status: 'Draft',
        createdBy: 'c005',
        createdAt: new Date('2024-02-04'),
        factoryName: 'DPL 2',
        department: 'Training',
        errorCategory: 'Training'
      },
      {
        notificationNumber: 'PENDING-012',
        sapEquipment: 'Equipment G',
        problemDescription: 'Supplier quality issue',
        status: 'Submitted',
        createdBy: 'c005',
        createdAt: new Date('2024-02-05'),
        factoryName: 'URIL',
        department: 'Procurement',
        errorCategory: 'Supplier Issue'
      },
      {
        notificationNumber: 'PENDING-013',
        sapEquipment: 'Equipment H',
        problemDescription: 'Energy efficiency concern',
        status: 'Submitted',
        createdBy: 'c005',
        createdAt: new Date('2024-02-06'),
        factoryName: 'DPL 1',
        department: 'Engineering',
        errorCategory: 'Energy Efficiency'
      },
      {
        notificationNumber: 'PENDING-014',
        sapEquipment: 'Equipment I',
        problemDescription: 'Waste reduction opportunity',
        status: 'Draft',
        createdBy: 'c005',
        createdAt: new Date('2024-02-07'),
        factoryName: 'DPL 2',
        department: 'Operations',
        errorCategory: 'Waste Reduction'
      },
      {
        notificationNumber: 'PENDING-015',
        sapEquipment: 'Equipment J',
        problemDescription: 'Inventory management issue',
        status: 'Submitted',
        createdBy: 'c005',
        createdAt: new Date('2024-02-08'),
        factoryName: 'URIL',
        department: 'Inventory',
        errorCategory: 'Inventory Management'
      },
      
      // c006 - Anas: 1 pending RCCA
      {
        notificationNumber: 'PENDING-016',
        sapEquipment: 'Equipment K',
        problemDescription: 'Communication breakdown',
        status: 'Submitted',
        createdBy: 'c006',
        createdAt: new Date('2024-02-09'),
        factoryName: 'DPL 1',
        department: 'Communication',
        errorCategory: 'Communication Failure'
      },
      
      // c007 - Kamran: 3 pending RCCAs
      {
        notificationNumber: 'PENDING-017',
        sapEquipment: 'Equipment L',
        problemDescription: 'Software control error',
        status: 'Draft',
        createdBy: 'c007',
        createdAt: new Date('2024-02-10'),
        factoryName: 'DPL 2',
        department: 'IT',
        errorCategory: 'Software/Control Error'
      },
      {
        notificationNumber: 'PENDING-018',
        sapEquipment: 'Equipment M',
        problemDescription: 'Environmental condition issue',
        status: 'Submitted',
        createdBy: 'c007',
        createdAt: new Date('2024-02-11'),
        factoryName: 'URIL',
        department: 'Environmental',
        errorCategory: 'Environmental Condition'
      },
      {
        notificationNumber: 'PENDING-019',
        sapEquipment: 'Equipment N',
        problemDescription: 'Logistics handling problem',
        status: 'Draft',
        createdBy: 'c007',
        createdAt: new Date('2024-02-12'),
        factoryName: 'DPL 1',
        department: 'Logistics',
        errorCategory: 'Logistics/Handling Issue'
      },
      
      // c008 - Muneeb: 2 pending RCCAs
      {
        notificationNumber: 'PENDING-020',
        sapEquipment: 'Equipment O',
        problemDescription: 'Time constraint issue',
        status: 'Submitted',
        createdBy: 'c008',
        createdAt: new Date('2024-02-13'),
        factoryName: 'DPL 2',
        department: 'Operations',
        errorCategory: 'Time Constraint'
      },
      {
        notificationNumber: 'PENDING-021',
        sapEquipment: 'Equipment P',
        problemDescription: 'Quality control issue',
        status: 'Draft',
        createdBy: 'c008',
        createdAt: new Date('2024-02-14'),
        factoryName: 'URIL',
        department: 'Quality Control',
        errorCategory: 'Quality Issue'
      },
      
      // c009 - Ayesha: 4 pending RCCAs
      {
        notificationNumber: 'PENDING-022',
        sapEquipment: 'Equipment Q',
        problemDescription: 'Equipment calibration needed',
        status: 'Submitted',
        createdBy: 'c009',
        createdAt: new Date('2024-02-15'),
        factoryName: 'DPL 1',
        department: 'Quality Control',
        errorCategory: 'Calibration'
      },
      {
        notificationNumber: 'PENDING-023',
        sapEquipment: 'Equipment R',
        problemDescription: 'Process documentation update',
        status: 'Submitted',
        createdBy: 'c009',
        createdAt: new Date('2024-02-16'),
        factoryName: 'DPL 2',
        department: 'Documentation',
        errorCategory: 'Documentation'
      },
      {
        notificationNumber: 'PENDING-024',
        sapEquipment: 'Equipment S',
        problemDescription: 'Training program needed',
        status: 'Draft',
        createdBy: 'c009',
        createdAt: new Date('2024-02-17'),
        factoryName: 'URIL',
        department: 'Training',
        errorCategory: 'Training'
      },
      {
        notificationNumber: 'PENDING-025',
        sapEquipment: 'Equipment T',
        problemDescription: 'Safety protocol review',
        status: 'Submitted',
        createdBy: 'c009',
        createdAt: new Date('2024-02-18'),
        factoryName: 'DPL 1',
        department: 'Safety',
        errorCategory: 'Safety Issue'
      },
      
      // c010 - Ahsan: 1 pending RCCA
      {
        notificationNumber: 'PENDING-026',
        sapEquipment: 'Equipment U',
        problemDescription: 'Maintenance schedule review',
        status: 'Draft',
        createdBy: 'c010',
        createdAt: new Date('2024-02-19'),
        factoryName: 'DPL 2',
        department: 'Maintenance',
        errorCategory: 'Maintenance'
      }
    ];
    
    // Insert sample pending records
    const result = await PendingRCCA.insertMany(samplePendingRCCAs);
    console.log(`Created ${result.length} sample pending RCCA records`);
    
    // Verify the distribution
    const factories = ['DPL 1', 'DPL 2', 'URIL'];
    for (const factory of factories) {
      const count = await PendingRCCA.countDocuments({ factoryName: factory });
      console.log(`${factory}: ${count} pending records`);
    }
    
    // Show status distribution
    const submittedCount = await PendingRCCA.countDocuments({ status: 'Submitted' });
    const draftCount = await PendingRCCA.countDocuments({ status: 'Draft' });
    console.log(`Submitted: ${submittedCount} records`);
    console.log(`Draft: ${draftCount} records`);
    
    // Show employee distribution
    const employees = await PendingRCCA.distinct('createdBy');
    console.log(`\nEmployee distribution:`);
    for (const employee of employees) {
      const count = await PendingRCCA.countDocuments({ createdBy: employee });
      console.log(`${employee}: ${count} pending records`);
    }
    
    console.log('Sample pending RCCA records created successfully!');
    
  } catch (error) {
    console.error('Error creating sample pending RCCAs:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the creation
createSamplePendingRCCAs(); 