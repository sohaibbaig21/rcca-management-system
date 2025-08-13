const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/your_database_name', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Import the RCCA model
const RCCA = require('./backend/models/RCCA');

async function deleteRCCAs() {
  try {
    // Example: Delete all RCCAs with status "Draft"
    const result = await RCCA.deleteMany({ status: 'Draft' });
    console.log(`Deleted ${result.deletedCount} RCCAs with status 'Draft'`);
    
    // Example: Delete a specific RCCA by ID
    // const result = await RCCA.deleteOne({ _id: 'your_rcca_id_here' });
    // console.log(`Deleted RCCA: ${result.deletedCount}`);
    
    // Example: Delete RCCAs created by a specific user
    // const result = await RCCA.deleteMany({ createdBy: 'user_id_here' });
    // console.log(`Deleted ${result.deletedCount} RCCAs created by user`);
    
  } catch (error) {
    console.error('Error deleting RCCAs:', error);
  } finally {
    mongoose.connection.close();
  }
}

deleteRCCAs(); 