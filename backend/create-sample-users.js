const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rcca-db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const User = require('./models/User');

async function createSampleUsers() {
  try {
    console.log('Creating sample users...');
    
    // Clear existing users
    await User.deleteMany({});
    console.log('Cleared existing users');
    
    // Sample users data
    const sampleUsers = [
      {
        id: 'c050',
        name: 'c050',
        email: 'c050@company.com',
        password: 'password123',
        role: 'employee',
        department: 'Production',
        factory: 'DPL 1',
        createdAt: new Date()
      },
      {
        id: 'c051',
        name: 'c051',
        email: 'c051@company.com',
        password: 'password123',
        role: 'employee',
        department: 'Quality',
        factory: 'DPL 1',
        createdAt: new Date()
      },
      {
        id: 'c052',
        name: 'c052',
        email: 'c052@company.com',
        password: 'password123',
        role: 'employee',
        department: 'Maintenance',
        factory: 'DPL 1',
        createdAt: new Date()
      },
      {
        id: 'c053',
        name: 'c053',
        email: 'c053@company.com',
        password: 'password123',
        role: 'employee',
        department: 'Production',
        factory: 'DPL 1',
        createdAt: new Date()
      },
      {
        id: 'admin',
        name: 'Admin User',
        email: 'admin@company.com',
        password: 'admin123',
        role: 'admin',
        department: 'Management',
        factory: 'DPL 1',
        createdAt: new Date()
      }
    ];
    
    // Insert sample users
    const result = await User.insertMany(sampleUsers);
    console.log(`Created ${result.length} sample users`);
    
    // Display created users
    console.log('Created users:');
    result.forEach(user => {
      console.log(`- ${user.name} (${user.id}) - ${user.role} - ${user.department} - ${user.factory}`);
    });
    
    console.log('Sample users created successfully!');
    
  } catch (error) {
    console.error('Error creating sample users:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the creation
createSampleUsers(); 