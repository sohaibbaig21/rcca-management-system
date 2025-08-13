const express = require('express');
const router = express.Router();
const RCCA = require('../models/RCCA');
const PendingRCCA = require('../models/PendingRCCA');
const Notification = require('../models/Notification');

// Middleware to check editing permissions
const checkEditPermission = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { userId, isAdmin } = req.body;
    
    // Find RCCA in both collections
    let rcca = await RCCA.findById(id);
    if (!rcca) {
      rcca = await PendingRCCA.findById(id);
    }
    
    if (!rcca) {
      return res.status(404).json({ error: 'RCCA not found' });
    }
    
    // If no permissions field exists (old RCCAs), allow access
    if (!rcca.editingPermissions) {
      return next();
    }
    
    const permissions = rcca.editingPermissions;
    
    // Creator always has permission
    if (permissions.creator === userId) {
      return next();
    }
    
    // Admins have permission
    if (isAdmin && permissions.admins.includes(userId)) {
      return next();
    }
    
    // For draft status: Team members have permission
    if (rcca.status === 'Draft' && permissions.teamMembers.includes(userId)) {
      return next();
    }
    
    // For submitted status: Only creator and admins can edit
    if (rcca.status !== 'Draft') {
      return res.status(403).json({ error: 'You do not have permission to edit this RCCA' });
    }
    
    return res.status(403).json({ error: 'You do not have permission to edit this RCCA' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const ERROR_CATEGORIES = [
  'Human Error',
  'Equipment Failure',
  'Process Deviation',
  'Material Defect',
  'External Factors',
  'Design Flaw',
  'Maintenance Lapse',
  'Measurement Error',
  'Training Gap',
  'Communication Failure',
  'Documentation Error',
  'Software/Control Error',
  'Environmental Condition',
  'Logistics/Handling Issue',
  'Time Constraint'
];

// GET /api/rcca - Get all RCCAs (both approved and pending)
router.get('/', async (req, res) => {
  try {
    // Get RCCAs from both collections
    const approvedRccas = await RCCA.find({}).sort({ createdAt: -1 });
    const pendingRccas = await PendingRCCA.find({}).sort({ createdAt: -1 });
    
    // Combine and sort by creation date
    const allRccas = [...approvedRccas, ...pendingRccas].sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    
    res.json(allRccas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rcca/stats
router.get('/stats', async (req, res) => {
  try {
    const rccas = await RCCA.find({ status: { $ne: 'Rejected' } }); // Only approved RCCAs count for stats
    const pendingRccas = await PendingRCCA.find({ status: { $ne: 'Rejected' } }); // Include pending RCCAs
    const now = new Date();
    const totalRCCAs = rccas.length + pendingRccas.length; // Total includes both approved and pending
    const openInProgress = rccas.filter(r => r.status === 'Draft' || r.status === 'Submitted' || r.status === 'In Progress').length + 
                          pendingRccas.filter(r => r.status === 'Draft' || r.status === 'Submitted' || r.status === 'In Progress').length;
    const overdue = rccas.filter(r => r.status !== 'Completed' && r.completedAt && new Date(r.completedAt) < now).length;
    const completed = rccas.filter(r => r.status === 'Completed' || r.status === 'Approved').length;
    // Average resolution time (in days)
    const completedRCCAs = rccas.filter(r => r.status === 'Completed' && r.createdAt && r.completedAt);
    const avgResTime = completedRCCAs.length > 0 ?
      (completedRCCAs.reduce((sum, r) => sum + ((r.completedAt - r.createdAt) / (1000 * 60 * 60 * 24)), 0) / completedRCCAs.length).toFixed(1)
      : 0;
    // Weekly trend (number of RCCAs created per day in the last 7 days)
    const weeklyTrend = Array(7).fill(0);
    for (const r of [...rccas, ...pendingRccas]) {
      if (r.createdAt) {
        const daysAgo = Math.floor((now - new Date(r.createdAt)) / (1000 * 60 * 60 * 24));
        if (daysAgo >= 0 && daysAgo < 7) {
          weeklyTrend[6 - daysAgo]++;
        }
      }
    }
    res.json({
      totalRCCAs,
      openInProgress,
      overdue,
      completed,
      averageResolutionTime: avgResTime,
      weeklyTrend
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rcca/draft - Employee saves RCCA as draft (goes to pending collection)
router.post('/draft', async (req, res) => {
  try {
    console.log('RCCA DRAFT BODY:', req.body); // Debug log
    
    // Fill missing fields with empty string (except errorCategory)
    const allFields = [
      'notificationNumber','sapEquipment','whereHappened','problemNoticedDate','problemNoticedTime','problemNoticedShift','reportedDate','reportedTime','numberOfLots','totalQuantity','piecesAffected','videoLink','rccaChampion','championEmail','otherResources','problemDescription','beforeImages','afterImages','assignedMembers','immediateActions','customerSorting','customerRework','manufacturerSorting','manufacturerRework','shipAudit','rootCauseAnalysis','correctiveActions','preventiveActions','verification','followUp','causesEffects','department','priority','status','createdBy','createdAt','updatedAt','completedAt','mentionProblem','customerName','pictureAvail','championDepartment','customerActions','implementedBy','verifiedBy','manufacturerActions','manufacturerImplementedBy','manufacturerVerifiedBy','inTransitActions','inTransitImplementedBy','inTransitVerifiedBy','causeEffectDetails','permanentActions','lotConfirmations','similarProcesses','managerQA','headProduction','factoryName','editingPermissions'
    ];
    
    const data = { ...req.body };
    allFields.forEach(f => { if (!(f in data)) data[f] = ""; });
    
    // Set status to Draft and save to pending collection
    data.status = 'Draft';
    data.createdAt = new Date();
    data.updatedAt = new Date();
    
    // Initialize editing permissions if not present
    if (!data.editingPermissions) {
      data.editingPermissions = {
        creator: data.createdBy || data.userId,
        teamMembers: data.assignedMembers ? data.assignedMembers.map((m) => m.id) : [],
        admins: [],
        lastUpdated: new Date()
      };
    }
    
    console.log('Saving Draft RCCA:', data); // Debug log
    
    const pendingRcca = new PendingRCCA(data);
    await pendingRcca.save();
    res.status(201).json({ message: 'RCCA saved as draft successfully', id: pendingRcca._id });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST /api/rcca/submit - Employee submits RCCA for approval (goes to pending)
router.post('/submit', async (req, res) => {
  try {
    console.log('=== RCCA SUBMIT ENDPOINT CALLED ===');
    console.log('RCCA SUBMIT BODY:', req.body); // Debug log
    
    // Fill missing fields with empty string (except errorCategory)
    const allFields = [
      'notificationNumber','sapEquipment','whereHappened','problemNoticedDate','problemNoticedTime','problemNoticedShift','reportedDate','reportedTime','numberOfLots','totalQuantity','piecesAffected','videoLink','rccaChampion','championEmail','otherResources','problemDescription','beforeImages','afterImages','assignedMembers','immediateActions','customerSorting','customerRework','manufacturerSorting','manufacturerRework','shipAudit','rootCauseAnalysis','correctiveActions','preventiveActions','verification','followUp','causesEffects','department','priority','status','createdBy','createdAt','updatedAt','completedAt','mentionProblem','customerName','pictureAvail','championDepartment','customerActions','implementedBy','verifiedBy','manufacturerActions','manufacturerImplementedBy','manufacturerVerifiedBy','inTransitActions','inTransitImplementedBy','inTransitVerifiedBy','causeEffectDetails','permanentActions','lotConfirmations','similarProcesses','managerQA','headProduction','factoryName','editingPermissions'
    ];
    
    const data = { ...req.body };
    allFields.forEach(f => { if (!(f in data)) data[f] = ""; });
    // errorCategory must be present and valid
    if (!data.errorCategory || !ERROR_CATEGORIES.includes(data.errorCategory)) {
      // If no error category is provided, set a default one
      data.errorCategory = 'Human Error';
      console.log('No error category provided, setting default to Human Error');
    }
    console.log('Saving PendingRCCA:', data); // Debug log
    
    // Set status to Submitted and save to pending collection
    data.status = 'Submitted';
    data.createdAt = new Date();
    data.updatedAt = new Date();
    
    // Initialize editing permissions if not present
    if (!data.editingPermissions) {
      data.editingPermissions = {
        creator: data.createdBy || data.userId,
        teamMembers: data.assignedMembers ? data.assignedMembers.map((m) => m.id) : [],
        admins: [],
        lastUpdated: new Date()
      };
    }
    
    const pendingRcca = new PendingRCCA(data);
    await pendingRcca.save();
    console.log('Successfully saved new RCCA with ID:', pendingRcca._id);
    console.log('RCCA data saved:', {
      notificationNumber: pendingRcca.notificationNumber,
      createdBy: pendingRcca.createdBy,
      status: pendingRcca.status,
      factoryName: pendingRcca.factoryName
    });
    console.log('=== RCCA SUBMIT SUCCESS ===');
    console.log('Sending response:', { message: 'RCCA submitted successfully for approval', id: pendingRcca._id });
    res.status(201).json({ message: 'RCCA submitted successfully for approval', id: pendingRcca._id });
  } catch (error) {
    console.log('=== RCCA SUBMIT ERROR ===');
    console.error('Error in submit endpoint:', error);
    res.status(400).json({ error: error.message });
  }
});

// GET /api/rcca/list - Get all RCCAs (including rejected for chart purposes)
router.get('/list', async (req, res) => {
  try {
    const { isAdmin, includeRejected } = req.query;
    let query = {};
    
    // If includeRejected is true, show all RCCAs (for chart purposes)
    // If not admin and not explicitly requesting rejected, exclude rejected RCCAs
    if (!isAdmin || isAdmin === 'false') {
      if (!includeRejected || includeRejected === 'false') {
        query.status = { $ne: 'Rejected' };
      }
    }
    
    const rccas = await RCCA.find(query).sort({ createdAt: -1});
    res.json(rccas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rcca/list/submitted - Get submitted RCCAs for admin approval (from pending collection)
router.get('/list/submitted', async (req, res) => {
  try {
    const pendingRccas = await PendingRCCA.find({ status: 'Submitted' }).sort({ createdAt: -1});
    res.json(pendingRccas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rcca/list/draft - Get draft RCCAs (from pending collection)
router.get('/list/draft', async (req, res) => {
  try {
    const pendingRccas = await PendingRCCA.find({ status: 'Draft' }).sort({ createdAt: -1});
    res.json(pendingRccas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rcca/:id - Get specific RCCA (check both collections)
router.get('/:id', async (req, res) => {
  try {
    // First check approved RCCAs
    let rcca = await RCCA.findById(req.params.id);
    if (!rcca) {
      // If not found in approved, check pending
      rcca = await PendingRCCA.findById(req.params.id);
    }
    
    if (!rcca) {
      return res.status(404).json({ error: 'RCCA not found' });
    }
    res.json(rcca);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/rcca/approve/:id - Admin approves RCCA (moves from pending to approved)
router.put('/approve/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { approvedBy } = req.body; // Get the user ID who is approving
    
    // Find the pending RCCA
    const pendingRcca = await PendingRCCA.findById(id);
    if (!pendingRcca) {
      return res.status(404).json({ error: 'Pending RCCA not found' });
    }
    
    // Create approved RCCA data
    const approvedData = {
      ...pendingRcca.toObject(),
      status: 'Approved',
      approvedBy: approvedBy,
      updatedAt: new Date(),
      completedAt: new Date(),
      errorCategory: pendingRcca.errorCategory || null // Explicitly set errorCategory
    };
    console.log('APPROVING RCCA DATA:', approvedData);
    
    // Remove _id to create new document
    delete approvedData._id;
    
    // Save to approved RCCA collection
    const approvedRcca = new RCCA(approvedData);
    await approvedRcca.save();
    
    // Create notification for the RCCA creator
    const notification = new Notification({
      userId: pendingRcca.createdBy,
      message: `Your RCCA ${pendingRcca.notificationNumber || pendingRcca._id} has been approved.`,
      type: 'success',
      rccaId: approvedRcca._id.toString(),
      read: false
    });
    await notification.save();
    
    // Remove from pending collection
    await PendingRCCA.findByIdAndDelete(id);
    
    res.json({ message: 'RCCA approved successfully', rcca: approvedRcca });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/rcca/reject/:id - Admin rejects RCCA (moves from pending to approved collection with Rejected status)
router.put('/reject/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason, rejectedBy } = req.body;
    
    if (!reason || reason.trim() === '') {
      return res.status(400).json({ error: 'Rejection reason is required.' });
    }
    
    // Find the pending RCCA
    const pendingRcca = await PendingRCCA.findById(id);
    if (!pendingRcca) {
      return res.status(404).json({ error: 'Pending RCCA not found' });
    }
    
    // Create rejected RCCA data
    const rejectedData = {
      ...pendingRcca.toObject(),
      status: 'Rejected',
      rejectedBy: rejectedBy,
      rejectionReason: reason,
      updatedAt: new Date()
    };
    
    // Remove _id to create new document
    delete rejectedData._id;
    
    // Save to approved RCCA collection with Rejected status
    const rejectedRcca = new RCCA(rejectedData);
    await rejectedRcca.save();
    
    // Create notification for the RCCA creator
    const notification = new Notification({
      userId: pendingRcca.createdBy,
      message: `Your RCCA ${pendingRcca.notificationNumber || pendingRcca._id} has been rejected. Reason: ${reason}`,
      type: 'error',
      rccaId: rejectedRcca._id.toString(),
      reason: reason,
      read: false
    });
    await notification.save();
    
    // Remove from pending collection
    await PendingRCCA.findByIdAndDelete(id);
    
    res.json({ message: 'RCCA rejected successfully', rcca: rejectedRcca });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/rcca/update/:id - Admin updates RCCA (check both collections)
router.put('/update/:id', checkEditPermission, async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = {
      ...req.body,
      updatedAt: new Date()
    };
    
    // Try to update in approved RCCAs first
    let updated = await RCCA.findByIdAndUpdate(id, updatedData, { new: true });
    
    // If not found in approved, try pending
    if (!updated) {
      updated = await PendingRCCA.findByIdAndUpdate(id, updatedData, { new: true });
    }
    
    if (!updated) {
      return res.status(404).json({ error: 'RCCA not found' });
    }
    res.json({ message: 'RCCA updated successfully', rcca: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rcca/delete/:id - Soft delete RCCA (check both collections)
router.post('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    if (!reason || reason.trim() === '') {
      return res.status(400).json({ error: 'Reason for deletion is required.' });
    }
    
    // Try to soft delete from approved RCCAs first
    let updated = await RCCA.findByIdAndUpdate(id, {
      status: 'Deleted',
      deletionReason: reason,
      updatedAt: new Date() 
    }, { new: true });
    
    // If not found in approved, try pending
    if (!updated) {
      updated = await PendingRCCA.findByIdAndUpdate(id, {
        status: 'Deleted',
        deletionReason: reason,
        updatedAt: new Date() 
      }, { new: true });
    }
    
    if (!updated) {
      return res.status(404).json({ error: 'RCCA not found' });
    }
    
    res.json({ message: 'RCCA deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rcca/notifications/:userId - Get notifications for a user
router.get('/notifications/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await Notification.find({ userId }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rcca/notifications/:notificationId/read - Mark notification as read
router.post('/notifications/:notificationId/read', async (req, res) => {
  try {
    const { notificationId } = req.params;
    const notification = await Notification.findByIdAndUpdate(
      notificationId, 
      { read: true }, 
      { new: true }
    );
    res.json(notification);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rcca/resubmit/:id - Employee resubmits rejected RCCA for approval
router.post('/resubmit/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;
    
    console.log('Resubmit request for RCCA ID:', id);
    
    // Find the rejected RCCA
    const rejectedRcca = await RCCA.findById(id);
    if (!rejectedRcca) {
      console.log('RCCA not found for ID:', id);
      return res.status(404).json({ error: 'RCCA not found' });
    }
    
    console.log('Found RCCA with status:', rejectedRcca.status);
    
    if (rejectedRcca.status !== 'Rejected') {
      console.log('RCCA is not rejected, status is:', rejectedRcca.status);
      return res.status(400).json({ error: 'Only rejected RCCAs can be resubmitted' });
    }
    // errorCategory must be present and valid
    if (!updatedData.errorCategory || !ERROR_CATEGORIES.includes(updatedData.errorCategory)) {
      return res.status(400).json({ error: 'A valid error category must be selected.' });
    }
    // Create resubmitted RCCA data
    const resubmittedData = {
      ...updatedData,
      status: 'Submitted',
      resubmittedAt: new Date(),
      updatedAt: new Date(),
      // Keep the original creation info but update the submission
      originalCreatedAt: rejectedRcca.createdAt,
      originalCreatedBy: rejectedRcca.createdBy,
      // Clear rejection info
      rejectedBy: "",
      rejectionReason: ""
    };
    // Remove _id to create new document in pending collection
    delete resubmittedData._id;
    // Save to pending collection for approval
    const pendingRcca = new PendingRCCA(resubmittedData);
    await pendingRcca.save();
    // Update the original rejected RCCA to show it was resubmitted
    const updatedRcca = await RCCA.findByIdAndUpdate(id, {
      status: 'Resubmitted',
      resubmittedAt: new Date(),
      updatedAt: new Date(),
      // Clear rejection info since it's being resubmitted
      rejectedBy: "",
      rejectionReason: ""
    }, { new: true });
    console.log('Updated RCCA status to:', updatedRcca.status);
    // Create notification for admin about resubmission
    const notification = new Notification({
      userId: 'admin', // This will be handled by the frontend to notify all admins
      message: `RCCA ${rejectedRcca.notificationNumber || rejectedRcca._id} has been resubmitted for approval.`,
      type: 'info',
      rccaId: pendingRcca._id.toString(),
      read: false
    });
    await notification.save();
    console.log('Resubmission completed successfully');
    res.json({ 
      message: 'RCCA resubmitted successfully for approval', 
      pendingRcca: pendingRcca,
      updatedRcca: updatedRcca
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Flexible data query endpoint for chatbot
router.post('/query', async (req, res) => {
  try {
    const { intent, filters } = req.body;
    let query = {};
    // Machine filter (search in problemStatement and sapEquipment)
    if (filters?.machine) {
      query.$or = [
        { sapEquipment: { $regex: filters.machine, $options: 'i' } },
        { problemStatement: { $regex: filters.machine, $options: 'i' } },
        { mentionProblem: { $regex: filters.machine, $options: 'i' } }
      ];
    }
    // Department filter
    if (filters?.department) {
      query.department = { $regex: filters.department, $options: 'i' };
    }
    // Error category filter
    if (filters?.errorCategory) {
      query.errorCategory = { $regex: filters.errorCategory, $options: 'i' };
    }
    // Date filter (single date or range)
    if (filters?.date) {
      const date = new Date(filters.date);
      const nextDay = new Date(date);
      nextDay.setDate(date.getDate() + 1);
      query.createdAt = { $gte: date, $lt: nextDay };
    }
    if (filters?.dateRange) {
      const [from, to] = filters.dateRange.split(' to ');
      query.createdAt = { $gte: new Date(from), $lte: new Date(to) };
    }
    // Status filter
    if (filters?.status) {
      query.status = filters.status;
    }
    // Factory filter
    if (filters?.factoryName) {
      query.factoryName = { $regex: filters.factoryName, $options: 'i' };
    }
    // Add more filters as needed

    // Handle aggregate queries (e.g., most by field)
    if ((intent === 'most_by_field' || intent === 'least_by_field') && filters?.field) {
      const match = { ...query };
      // Exclude empty strings for the aggregation field
      match[filters.field] = { $ne: "" };
      let groupStage;
      if ((filters.field === 'createdAt' || filters.field === 'date') && req.body.groupByDate) {
        groupStage = { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } };
      } else {
        groupStage = { $group: { _id: `$${filters.field}`, count: { $sum: 1 } } };
      }
      const sortStage = { $sort: { count: intent === 'most_by_field' ? -1 : 1 } };
      const result = await RCCA.aggregate([
        { $match: match },
        groupStage,
        sortStage,
        { $limit: 1 }
      ]);
      if (result.length === 0) return res.json({ value: null, count: 0 });
      return res.json({ value: result[0]._id, count: result[0].count });
    }
    // Handle least_by_field queries (e.g., least/lowest/min by field)
    if (intent === 'least_by_field' && filters?.field) {
      const match = { ...query };
      // Exclude empty strings for the aggregation field
      match[filters.field] = { $ne: "" };
      const result = await RCCA.aggregate([
        { $match: match },
        { $group: { _id: `$${filters.field}`, count: { $sum: 1 } } },
        { $sort: { count: 1 } }, // ascending
        { $limit: 1 }
      ]);
      if (result.length === 0) return res.json({ value: null, count: 0 });
      return res.json({ value: result[0]._id, count: result[0].count });
    }

    // Default: list RCCAs
    const rccas = await RCCA.find(query).sort({ createdAt: -1 });
    res.json({ rccas });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rcca/complaint - Submit a complaint/feedback
router.post('/complaint', async (req, res) => {
  try {
    const { userId, userName, issue, timestamp } = req.body;
    
    // Validate required fields
    if (!userId || !userName || !issue) {
      return res.status(400).json({ 
        error: 'Missing required fields: userId, userName, and issue are required' 
      });
    }

    // Create a notification for admin about the complaint
    const notification = new Notification({
      userId: 'admin', // Send to admin
      message: `Complaint/Feedback from ${userName} (ID: ${userId}): ${issue}`,
      type: 'info',
      reason: `Submitted on ${new Date(timestamp).toLocaleString()}`,
      read: false,
      createdAt: new Date()
    });

    await notification.save();
    
    res.json({ 
      success: true, 
      message: 'Complaint submitted successfully. Admin will be notified.' 
    });
  } catch (error) {
    console.error('Error submitting complaint:', error);
    res.status(500).json({ 
      error: 'Failed to submit complaint. Please try again.' 
    });
  }
});

module.exports = router; 