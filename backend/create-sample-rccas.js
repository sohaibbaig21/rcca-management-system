const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rcca-db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const RCCA = require('./models/RCCA');

async function createSampleRCCAs() {
  try {
    console.log('Creating sample RCCA records...');
    
    // Clear existing records
    await RCCA.deleteMany({});
    console.log('Cleared existing records');
    
    // Sample RCCA data with error categories
    const sampleRCCAs = [
      {
        notificationNumber: 'RCCA-001',
        sapEquipment: 'Equipment A',
        problemDescription: 'Quality issue with product X',
        status: 'Submitted',
        createdBy: 'user1',
        createdAt: new Date('2024-01-15'),
        factoryName: 'DPL 1',
        errorCategory: 'Human Error',
        department: 'Production'
      },
      {
        notificationNumber: 'RCCA-002',
        sapEquipment: 'Equipment B',
        problemDescription: 'Machine malfunction',
        status: 'Approved',
        createdBy: 'user2',
        createdAt: new Date('2024-01-16'),
        factoryName: 'DPL 2',
        errorCategory: 'Equipment Failure',
        department: 'Maintenance'
      },
      {
        notificationNumber: 'RCCA-003',
        sapEquipment: 'Equipment C',
        problemDescription: 'Safety concern',
        status: 'Draft',
        createdBy: 'user3',
        createdAt: new Date('2024-01-17'),
        factoryName: 'URIL',
        errorCategory: 'Process Deviation',
        department: 'Safety'
      },
      {
        notificationNumber: 'RCCA-004',
        sapEquipment: 'Equipment D',
        problemDescription: 'Process improvement needed',
        status: 'Submitted',
        createdBy: 'user1',
        createdAt: new Date('2024-01-18'),
        factoryName: 'DPL 1',
        errorCategory: 'Process Deviation',
        department: 'Production'
      },
      {
        notificationNumber: 'RCCA-005',
        sapEquipment: 'Equipment E',
        problemDescription: 'Maintenance required',
        status: 'Approved',
        createdBy: 'user2',
        createdAt: new Date('2024-01-19'),
        factoryName: 'DPL 2',
        errorCategory: 'Maintenance Lapse',
        department: 'Maintenance'
      },
      {
        notificationNumber: 'RCCA-006',
        sapEquipment: 'Equipment F',
        problemDescription: 'Quality control issue',
        status: 'Draft',
        createdBy: 'user3',
        createdAt: new Date('2024-01-20'),
        factoryName: 'URIL',
        errorCategory: 'Material Defect',
        department: 'Quality'
      },
      {
        notificationNumber: 'RCCA-007',
        sapEquipment: 'Equipment G',
        problemDescription: 'Efficiency improvement',
        status: 'Submitted',
        createdBy: 'user1',
        createdAt: new Date('2024-01-21'),
        factoryName: 'DPL 1',
        errorCategory: 'Human Error',
        department: 'Production'
      },
      {
        notificationNumber: 'RCCA-008',
        sapEquipment: 'Equipment H',
        problemDescription: 'Training needed',
        status: 'Approved',
        createdBy: 'user2',
        createdAt: new Date('2024-01-22'),
        factoryName: 'DPL 2',
        errorCategory: 'Training Gap',
        department: 'HR'
      },
      {
        notificationNumber: 'RCCA-009',
        sapEquipment: 'Equipment I',
        problemDescription: 'Documentation update',
        status: 'Draft',
        createdBy: 'user3',
        createdAt: new Date('2024-01-23'),
        factoryName: 'URIL',
        errorCategory: 'Documentation Error',
        department: 'Administration'
      },
      {
        notificationNumber: 'RCCA-010',
        sapEquipment: 'Equipment J',
        problemDescription: 'Standard operating procedure',
        status: 'Submitted',
        createdBy: 'user1',
        createdAt: new Date('2024-01-24'),
        factoryName: 'DPL 1',
        errorCategory: 'Process Deviation',
        department: 'Production'
      },
      // Additional RCCAs for DPL 1 to show error category distribution
      {
        notificationNumber: 'RCCA-011',
        sapEquipment: 'Equipment K',
        problemDescription: 'Equipment breakdown',
        status: 'Submitted',
        createdBy: 'user2',
        createdAt: new Date('2024-01-25'),
        factoryName: 'DPL 1',
        errorCategory: 'Equipment Failure',
        department: 'Maintenance'
      },
      {
        notificationNumber: 'RCCA-012',
        sapEquipment: 'Equipment L',
        problemDescription: 'Operator mistake',
        status: 'Approved',
        createdBy: 'user3',
        createdAt: new Date('2024-01-26'),
        factoryName: 'DPL 1',
        errorCategory: 'Human Error',
        department: 'Production'
      },
      {
        notificationNumber: 'RCCA-013',
        sapEquipment: 'Equipment M',
        problemDescription: 'Material quality issue',
        status: 'Submitted',
        createdBy: 'user1',
        createdAt: new Date('2024-01-27'),
        factoryName: 'DPL 1',
        errorCategory: 'Material Defect',
        department: 'Quality'
      },
      {
        notificationNumber: 'RCCA-014',
        sapEquipment: 'Equipment N',
        problemDescription: 'Process deviation',
        status: 'Draft',
        createdBy: 'user2',
        createdAt: new Date('2024-01-28'),
        factoryName: 'DPL 1',
        errorCategory: 'Process Deviation',
        department: 'Production'
      },
      {
        notificationNumber: 'RCCA-015',
        sapEquipment: 'Equipment O',
        problemDescription: 'Training deficiency',
        status: 'Submitted',
        createdBy: 'user3',
        createdAt: new Date('2024-01-29'),
        factoryName: 'DPL 1',
        errorCategory: 'Training Gap',
        department: 'HR'
      }
    ];
    
    // Insert sample records
    const result = await RCCA.insertMany(sampleRCCAs);
    console.log(`Created ${result.length} sample RCCA records`);
    
    // Verify the distribution
    const factories = ['DPL 1', 'DPL 2', 'URIL'];
    for (const factory of factories) {
      const count = await RCCA.countDocuments({ factoryName: factory });
      console.log(`${factory}: ${count} records`);
    }
    
    console.log('Sample RCCA records created successfully!');
    
  } catch (error) {
    console.error('Error creating sample RCCAs:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the creation
createSampleRCCAs(); 