const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rcca-db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const RCCA = require('./models/RCCA');

async function updateFactoryNames() {
  try {
    console.log('Starting factory name update...');
    
    // Get all RCCA records that don't have factoryName set
    const rccasWithoutFactory = await RCCA.find({ factoryName: { $exists: false } });
    console.log(`Found ${rccasWithoutFactory.length} RCCA records without factory names`);
    
    if (rccasWithoutFactory.length === 0) {
      console.log('All RCCA records already have factory names assigned');
      return;
    }
    
    // Define the three factories
    const factories = ['DPL 1', 'DPL 2', 'URIL'];
    
    // Update records by distributing them across the three factories
    for (let i = 0; i < rccasWithoutFactory.length; i++) {
      const rcca = rccasWithoutFactory[i];
      const factoryIndex = i % 3; // Distribute evenly across 3 factories
      const factoryName = factories[factoryIndex];
      
      await RCCA.findByIdAndUpdate(rcca._id, {
        factoryName: factoryName
      });
      
      console.log(`Updated RCCA ${rcca._id} with factory: ${factoryName}`);
    }
    
    console.log('Factory name update completed successfully!');
    
    // Verify the update
    const totalRccas = await RCCA.countDocuments();
    const rccasWithFactory = await RCCA.countDocuments({ factoryName: { $exists: true } });
    
    console.log(`Total RCCA records: ${totalRccas}`);
    console.log(`RCCA records with factory names: ${rccasWithFactory}`);
    
    // Show distribution
    for (const factory of factories) {
      const count = await RCCA.countDocuments({ factoryName: factory });
      console.log(`${factory}: ${count} records`);
    }
    
  } catch (error) {
    console.error('Error updating factory names:', error);
  } finally {
    mongoose.connection.close();
  }
}

// Run the update
updateFactoryNames(); 