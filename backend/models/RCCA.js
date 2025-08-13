const mongoose = require('mongoose');

const RCCASchema = new mongoose.Schema({
  // Section 1: Describe and Understand the Situation
  mentionProblem: String,
  notificationNumber: String,
  sapEquipment: String,
  whereHappened: String,
  problemNoticedDate: String,
  problemNoticedTime: String,
  problemNoticedShift: String,
  customerName: String,
  factoryName: String,
  errorCategory: String,
  department: String,
  problemReportedDate: String,
  problemReportedTime: String,
  numberOfLots: String,
  totalQuantity: String,
  piecesAffected: String,
  beforeImages: Array,
  afterImages: Array,
  pictureAvail: Boolean,

  // Section 2: Form the Team
  rccaChampion: String,
  championEmail: String,
  championDepartment: String,
  assignedMembers: Array,
  otherResources: String,

  // Section 3: Immediate Corrective Actions
  immediateActions: String,
  failureModeDeterminedByDAW: String,
  
  // Customer Actions
  customerActions: [{
    action: String,
    doneOn: String
  }],
  customerSorting: String,
  customerRework: String,
  customerReplacement: String,
  customerImplementedBy: String,
  customerVerifiedBy: String,

  // Manufacturer Actions
  manufacturerActions: [{
    action: String,
    doneOn: String
  }],
  manufacturerSorting: String,
  manufacturerRework: String,
  manufacturerReplacement: String,
  manufacturerImplementedBy: String,
  manufacturerVerifiedBy: String,

  // In Transit Actions
  inTransitActions: [{
    action: String,
    doneOn: String
  }],
  inTransitPreDelivery: String,
  inTransitSorting: String,
  inTransitRework: String,
  inTransitImplementedBy: String,
  inTransitVerifiedBy: String,

  // Section 4: Causes & Effects Analysis - Use mixed type to handle any data structure
  causeEffectDetails: mongoose.Schema.Types.Mixed,

  // Section 5: Root Cause Analysis
  rootCauseAnalysis: mongoose.Schema.Types.Mixed,

  // Section 6: Actions Required for a Permanent Solution
  permanentActions: [{
    actionNumber: Number,
    relatedFailureModes: [String],
    actionsToBeImplemented: String,
    dateActionWasImplemented: String,
    status: String,
    championName: String,
    verifiedBy: String,
    verificationMethod: String
  }],

  // Section 7: Validation and Lot Confirmation
  validationActions: [{
    actionTaken: String,
    validationDate: String,
    validationProcedureUsed: String,
    validationResults: String,
    validatedBy: String,
    comment: String
  }],
  lotConfirmations: [{
    lotNumber: String,
    lotDate: String,
    lotSize: String,
    rejection: String,
    signal: String
  }],

  // Section 8: Standardize Similar Processes and Closure
  similarProcesses: [{
    similarProductProcess: String,
    chancesOfSimilarFailure: Boolean,
    fmeaReviewedOn: String,
    documentsUpdatedDate: String,
    verifiedBy: String,
    validationDate: String,
    remarks: String
  }],

  // Additional fields for backward compatibility
  videoLink: String,
  problemDescription: String,
  correctiveActions: String,
  preventiveActions: String,
  verification: String,
  followUp: String,
  causesEffects: String,
  priority: String,
  status: String,
  createdBy: String,
  createdAt: Date,
  updatedAt: Date,
  completedAt: Date,
  editingPermissions: {
    creator: String,
    teamMembers: [String],
    admins: [String],
    lastUpdated: Date
  },
  managerQA: String,
  headProduction: String,
  headQuality: String,
  approvedBy: String,
  rejectionReason: String,
  deletionReason: String
});

module.exports = mongoose.model('RCCA', RCCASchema); 