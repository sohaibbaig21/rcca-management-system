const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/rcca_db', {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected for migration'))
.catch(err => console.log(err));

// Import models
const RCCA = require('./models/RCCA');
const PendingRCCA = require('./models/PendingRCCA');

async function migrateData() {
  try {
    console.log('Starting migration...');
    
    // Fix RCCA collection
    const rccas = await RCCA.find({});
    console.log(`Found ${rccas.length} RCCAs to migrate`);
    
    for (const rcca of rccas) {
      // Check if causeEffectDetails exists and is an object
      if (rcca.causeEffectDetails && typeof rcca.causeEffectDetails === 'object') {
        const oldDetails = rcca.causeEffectDetails;
        const newDetails = {};
        
        // Convert old field names to new ones
        if (oldDetails.Man) newDetails.man = oldDetails.Man;
        if (oldDetails.Machine) newDetails.machine = oldDetails.Machine;
        if (oldDetails.Material) newDetails.material = oldDetails.Material;
        if (oldDetails.Method) newDetails.method = oldDetails.Method;
        if (oldDetails.Measure) newDetails.measure = oldDetails.Measure;
        
        // Update the document
        await RCCA.updateOne(
          { _id: rcca._id },
          { $set: { causeEffectDetails: newDetails } }
        );
      } else {
        // If causeEffectDetails is empty string or null, set it to empty object
        await RCCA.updateOne(
          { _id: rcca._id },
          { $set: { causeEffectDetails: {} } }
        );
      }
    }
    
    // Fix PendingRCCA collection
    const pendingRccas = await PendingRCCA.find({});
    console.log(`Found ${pendingRccas.length} PendingRCCAs to migrate`);
    
    for (const rcca of pendingRccas) {
      // Check if causeEffectDetails exists and is an object
      if (rcca.causeEffectDetails && typeof rcca.causeEffectDetails === 'object') {
        const oldDetails = rcca.causeEffectDetails;
        const newDetails = {};
        
        // Convert old field names to new ones
        if (oldDetails.Man) newDetails.man = oldDetails.Man;
        if (oldDetails.Machine) newDetails.machine = oldDetails.Machine;
        if (oldDetails.Material) newDetails.material = oldDetails.Material;
        if (oldDetails.Method) newDetails.method = oldDetails.Method;
        if (oldDetails.Measure) newDetails.measure = oldDetails.Measure;
        
        // Update the document
        await PendingRCCA.updateOne(
          { _id: rcca._id },
          { $set: { causeEffectDetails: newDetails } }
        );
      } else {
        // If causeEffectDetails is empty string or null, set it to empty object
        await PendingRCCA.updateOne(
          { _id: rcca._id },
          { $set: { causeEffectDetails: {} } }
        );
      }
    }
    
    console.log('Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrateData(); 