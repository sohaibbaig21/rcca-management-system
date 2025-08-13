const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rcca-db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const RCCA = require('./models/RCCA');

async function checkFactoryNames() {
  try {
    console.log('Checking factory names in database...');
    
    // Get all RCCA records
    const allRccas = await RCCA.find({});
    console.log(`Total RCCA records: ${allRccas.length}`);
    
    // Check records without factory names
    const rccasWithoutFactory = await RCCA.find({ 
      $or: [
        { factoryName: { $exists: false } },
        { factoryName: null },
        { factoryName: '' }
      ]
    });
    console.log(`RCCA records without factory names: ${rccasWithoutFactory.length}`);
    
    // Check records with factory names
    const rccasWithFactory = await RCCA.find({ 
      factoryName: { $exists: true, $ne: null, $ne: '' }
    });
    console.log(`RCCA records with factory names: ${rccasWithFactory.length}`);
    
    // Show distribution by factory
    const factories = ['DPL 1', 'DPL 2', 'URIL'];
    for (const factory of factories) {
      const count = await RCCA.countDocuments({ factoryName: factory });
      console.log(`${factory}: ${count} records`);
    }
    
    // Show some sample records
    console.log('\nSample records:');
    const samples = await RCCA.find({}).limit(5);
    samples.forEach((rcca, index) => {
      console.log(`${index + 1}. ID: ${rcca._id}, Factory: ${rcca.factoryName || 'NOT SET'}, Status: ${rcca.status}`);
    });
    
  } catch (error) {
    console.error('Error checking factory names:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the check
checkFactoryNames(); 