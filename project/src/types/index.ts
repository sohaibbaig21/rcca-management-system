// Database interfaces - easily adaptable to MongoDB
export interface User {
  id: string;
  name: string;
  email?: string; // Derived from id + @gmail.com
}

export interface RCCA {
  _id?: string; // MongoDB document id
  id: string;
  title?: string;
  description?: string;
  department?: string;
  priority?: string;
  status?: string;
  createdBy?: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  dueDate?: Date;
  completedAt?: Date;
  assignedMembers?: any[]; // User IDs
  
  // RCCA Form sections
  problemDescription?: string;
  problemStatement?: string; // Added for backward compatibility
  beforeImages?: any[];
  afterImages?: any[];
  immediateActions?: string;
  rootCauseAnalysis?: any;
  correctiveActions?: string;
  preventiveActions?: string;
  verification?: string;
  followUp?: string;

  // Additional properties from backend model
  mentionProblem?: string;
  notificationNumber?: string;
  sapEquipment?: string;
  whereHappened?: string;
  problemNoticedDate?: string;
  problemNoticedTime?: string;
  problemNoticedShift?: string;
  customerName?: string;
  factoryName?: string;
  errorCategory?: string;
  problemReportedDate?: string;
  problemReportedTime?: string;
  numberOfLots?: string;
  totalQuantity?: string;
  piecesAffected?: string;
  pictureAvail?: boolean;

  // Section 2: Form the Team
  rccaChampion?: string;
  championEmail?: string;
  championDepartment?: string;
  otherResources?: string;

  // Section 3: Immediate Corrective Actions
  failureModeDeterminedByDAW?: string;
  
  // Customer Actions
  customerActions?: Array<{
    action: string;
    doneOn: string;
  }>;
  customerSorting?: string;
  customerRework?: string;
  customerReplacement?: string;
  customerImplementedBy?: string;
  customerVerifiedBy?: string;

  // Manufacturer Actions
  manufacturerActions?: Array<{
    action: string;
    doneOn: string;
  }>;
  manufacturerSorting?: string;
  manufacturerRework?: string;
  manufacturerReplacement?: string;
  manufacturerImplementedBy?: string;
  manufacturerVerifiedBy?: string;

  // In Transit Actions
  inTransitActions?: Array<{
    action: string;
    doneOn: string;
  }>;
  inTransitPreDelivery?: string;
  inTransitSorting?: string;
  inTransitRework?: string;
  inTransitImplementedBy?: string;
  inTransitVerifiedBy?: string;

  // Section 4: Causes & Effects Analysis
  causeEffectDetails?: any;
  causesEffects?: string;

  // Section 5: Root Cause Analysis
  // rootCauseAnalysis is already defined above

  // Section 6: Actions Required for a Permanent Solution
  permanentActions?: Array<{
    actionNumber: number;
    relatedFailureModes: string[];
    actionsToBeImplemented: string;
    dateActionWasImplemented: string;
    status: string;
    championName: string;
    verifiedBy: string;
    verificationMethod: string;
  }>;

  // Section 7: Validation and Lot Confirmation
  validationActions?: Array<{
    actionTaken: string;
    validationDate: string;
    validationProcedureUsed: string;
    validationResults: string;
    validatedBy: string;
    comment: string;
  }>;
  lotConfirmations?: Array<{
    lotNumber: string;
    lotDate: string;
    lotSize: string;
    rejection: string;
    signal: string;
  }>;

  // Section 8: Standardize Similar Processes and Closure
  similarProcesses?: Array<{
    similarProductProcess: string;
    chancesOfSimilarFailure: boolean;
    fmeaReviewedOn: string;
    documentsUpdatedDate: string;
    verifiedBy: string;
    validationDate: string;
    remarks: string;
  }>;

  // Additional fields for backward compatibility
  videoLink?: string;
  effectiveness?: string;
  lessons?: string;
  attachments?: string[];
  assignedTo?: string;
  completedDate?: string;
  reviewedBy?: string;
  approvedBy?: string;
  cost?: number;
  impact?: string;
  riskLevel?: string;
  rejectionReason?: string;
  deletionReason?: string;

  // Editing permissions
  editingPermissions?: {
    creator: string;
    teamMembers: string[];
    admins: string[];
    lastUpdated: Date;
  };

  // Management approvals
  managerQA?: string;
  headProduction?: string;
  headQuality?: string;
}

export interface DashboardStats {
  totalRCCAs: number;
  openInProgress: number;
  overdue: number;
  completed: number;
  averageResolutionTime: number; // in days
  weeklyTrend: number[];
  monthlyTrend: number[];
}

export interface FilterOptions {
  search: string;
  department: string;
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  priority: string;
  status: string;
  createdBy: string;
}