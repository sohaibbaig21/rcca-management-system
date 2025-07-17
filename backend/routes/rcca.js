const express = require('express');
const router = express.Router();
const RCCA = require('../models/RCCA');

// GET /api/rcca/stats
router.get('/stats', async (req, res) => {
  try {
    const rccas = await RCCA.find({ status: { $ne: 'Rejected' } }); // Exclude rejected RCCAs
    const now = new Date();
    const totalRCCAs = rccas.length;
    const openInProgress = rccas.filter(r => r.status === 'Draft' || r.status === 'Submitted' || r.status === 'In Progress').length;
    const overdue = rccas.filter(r => r.status !== 'Completed' && r.completedAt && new Date(r.completedAt) < now).length;
    const completed = rccas.filter(r => r.status === 'Completed' || r.status === 'Approved').length;
    // Average resolution time (in days)
    const completedRCCAs = rccas.filter(r => r.status === 'Completed' && r.createdAt && r.completedAt);
    const avgResTime = completedRCCAs.length > 0 ?
      (completedRCCAs.reduce((sum, r) => sum + ((r.completedAt - r.createdAt) / (1000 * 60 * 60 * 24)), 0) / completedRCCAs.length).toFixed(1)
      : 0;
    // Weekly trend (number of RCCAs created per day in the last 7 days)
    const weeklyTrend = Array(7).fill(0);
    for (const r of rccas) {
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

// POST /api/rcca/submit - Employee submits RCCA for approval
router.post('/submit', async (req, res) => {
  try {
    console.log('RCCA SUBMIT BODY:', req.body);
    
    // Fill missing fields with null
    const allFields = [
      'notificationNumber','sapEquipment','whereHappened','problemNoticedDate','problemNoticedTime','problemNoticedShift','reportedDate','reportedTime','numberOfLots','totalQuantity','piecesAffected','videoLink','rccaChampion','championEmail','otherResources','problemDescription','beforeImages','afterImages','assignedMembers','immediateActions','customerSorting','customerRework','manufacturerSorting','manufacturerRework','shipAudit','rootCauseAnalysis','correctiveActions','preventiveActions','verification','followUp','causesEffects','department','priority','status','createdBy','createdAt','updatedAt','completedAt','mentionProblem','omerName','pictureAvail','championDepartment','customerActions','implementedBy','verifiedBy','manufacturerActions','manufacturerImplementedBy','manufacturerVerifiedBy','inTransitActions','inTransitImplementedBy','inTransitVerifiedBy','causeEffectDetails','permanentActions','lotConfirmations','similarProcesses','managerQA','headProduction'
    ];
    
    const data = { ...req.body };
    allFields.forEach(f => { if (!(f in data)) data[f] = null; });
    
    // Set status to Submitted for employee submissions
    data.status = 'Submitted';
    data.createdAt = new Date();
    data.updatedAt = new Date();
    
    const rcca = new RCCA(data);
    await rcca.save();
    res.status(201).json({ message: 'RCCA submitted successfully for approval', id: rcca._id });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// GET /api/rcca/list - Get all RCCAs (excluding rejected ones for employees)
router.get('/list', async (req, res) => {
  try {
    const { isAdmin } = req.query;
    let query = {};
    // If not admin, exclude rejected RCCAs
    if (!isAdmin || isAdmin === 'false') {
      query.status = { $ne: 'Rejected' };
    }
    
    const rccas = await RCCA.find(query).sort({ createdAt: -1});
    res.json(rccas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rcca/list/submitted - Get submitted RCCAs for admin approval
router.get('/list/submitted', async (req, res) => {
  try {
    const rccas = await RCCA.find({ status: 'Submitted' }).sort({ createdAt: -1});
    res.json(rccas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rcca/list/draft - Get draft RCCAs
router.get('/list/draft', async (req, res) => {
  try {
    const rccas = await RCCA.find({ status: 'Draft' }).sort({ createdAt: -1});
    res.json(rccas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/rcca/:id - Get specific RCCA
router.get('/:id', async (req, res) => {
  try {
    const rcca = await RCCA.findById(req.params.id);
    if (!rcca) {
      return res.status(404).json({ error: 'RCCA not found' });
    }
    res.json(rcca);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/rcca/approve/:id - Admin approves RCCA
router.put('/approve/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = {
      ...req.body,
      status: 'Approved',
      updatedAt: new Date(),
      completedAt: new Date()
    };
    
    const updated = await RCCA.findByIdAndUpdate(id, updatedData, { new: true });
    if (!updated) {
      return res.status(404).json({ error: 'RCCA not found' });
    }
    res.json({ message: 'RCCA approved successfully', rcca: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/rcca/reject/:id - Admin rejects RCCA
router.put('/reject/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    if (!reason || reason.trim() === '') {
      return res.status(400).json({ error: 'Rejection reason is required.' });
    }
    
    const updated = await RCCA.findByIdAndUpdate(id, {
      status: 'Rejected', 
      rejectionReason: reason,
      updatedAt: new Date() 
    }, { new: true });
    
    if (!updated) {
      return res.status(404).json({ error: 'RCCA not found' });
    }
    
    res.json({ message: 'RCCA rejected successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PUT /api/rcca/update/:id - Admin updates RCCA
router.put('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = {
      ...req.body,
      updatedAt: new Date()
    };
    
    const updated = await RCCA.findByIdAndUpdate(id, updatedData, { new: true });
    if (!updated) {
      return res.status(404).json({ error: 'RCCA not found' });
    }
    res.json({ message: 'RCCA updated successfully', rcca: updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/rcca/delete/:id - Soft delete RCCA
router.post('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    if (!reason || reason.trim() === '') {
      return res.status(400).json({ error: 'Reason for deletion is required.' });
    }
    // Soft delete: set status to 'Deleted' instead of removing from DB
    const updated = await RCCA.findByIdAndUpdate(id, {
      status: 'Deleted',
      deletionReason: reason,
      updatedAt: new Date() 
    }, { new: true });
    if (!updated) {
      return res.status(404).json({ error: 'RCCA not found' });
    }
    res.json({ message: 'RCCA marked as deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 