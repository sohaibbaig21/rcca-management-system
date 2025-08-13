import React from 'react';
import { Book, X, Clock, Shield, Users, AlertCircle, CheckCircle, FileText, Edit, Lock } from 'lucide-react';

interface RuleBookProps {
  isOpen: boolean;
  onClose: () => void;
}

const RuleBook: React.FC<RuleBookProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const rules = [
    {
      category: "Approval & Editing Rules",
      icon: Clock,
      rules: [
        "Once approved, admin only has 7 days to edit any changes. After 7 days no edits can be made.",
        "Draft RCCAs can be edited by the creator and assigned team members at any time.",
        "Submitted RCCAs cannot be edited until they are approved or rejected.",
        "Rejected RCCAs can be resubmitted with corrections within 30 days.",
        "After 30 days, rejected RCCAs must be created as new submissions."
      ]
    },
    {
      category: "Access & Permissions",
      icon: Shield,
      rules: [
        "Admins can view and manage all RCCAs across all factories.",
        "Employees can only view and edit their own RCCAs.",
        "Team members assigned to an RCCA can edit it while in draft status.",
        "Only the creator and admins can edit RCCAs after submission.",
        "Factory-specific filtering applies to all users based on their assigned factory."
      ]
    },
    {
      category: "Status Management",
      icon: AlertCircle,
      rules: [
        "Draft: RCCA is being prepared and can be edited by creator and team members.",
        "Submitted: RCCA is awaiting admin approval, no edits allowed.",
        "Approved: RCCA is approved and can only be edited by admin within 7 days.",
        "Rejected: RCCA needs corrections and can be resubmitted within 30 days.",
        "Completed: RCCA has been fully implemented and verified."
      ]
    },
    {
      category: "Data & Documentation",
      icon: FileText,
      rules: [
        "All RCCAs must include problem description and root cause analysis.",
        "Before and after images are required for visual documentation.",
        "Immediate actions must be documented within 24 hours of problem identification.",
        "Corrective and preventive actions must be clearly defined with timelines.",
        "Verification steps must be documented to ensure effectiveness."
      ]
    },
    {
      category: "Timeline Requirements",
      icon: Clock,
      rules: [
        "RCCAs must be submitted within 48 hours of problem identification.",
        "Admin approval/rejection must be completed within 5 business days.",
        "Corrective actions must be implemented within 30 days of approval.",
        "Preventive actions must be implemented within 60 days of approval.",
        "Follow-up verification must be completed within 90 days of implementation."
      ]
    },
    {
      category: "Quality Standards",
      icon: CheckCircle,
      rules: [
        "All RCCAs must follow the 5-Why methodology for root cause analysis.",
        "Actions must be SMART (Specific, Measurable, Achievable, Relevant, Time-bound).",
        "Effectiveness metrics must be defined and tracked.",
        "Lessons learned must be documented and shared across the organization.",
        "Continuous improvement feedback must be incorporated into future RCCAs."
      ]
    },
    {
      category: "Communication & Collaboration",
      icon: Users,
      rules: [
        "All stakeholders must be notified within 24 hours of RCCA submission.",
        "Regular status updates must be provided to all team members.",
        "Cross-functional collaboration is required for complex issues.",
        "Knowledge sharing sessions must be conducted after RCCA completion.",
        "Best practices must be documented and shared across factories."
      ]
    },
    {
      category: "Compliance & Safety",
      icon: Shield,
      rules: [
        "All RCCAs must comply with safety regulations and standards.",
        "Environmental impact must be assessed for all corrective actions.",
        "Regulatory requirements must be verified before implementation.",
        "Safety reviews must be conducted for all proposed changes.",
        "Emergency procedures must be updated if affected by RCCA actions."
      ]
    },
    {
      category: "System Usage",
      icon: Lock,
      rules: [
        "All RCCA data must be entered accurately and completely.",
        "System access is granted based on user role and factory assignment.",
        "Data backup and recovery procedures must be followed.",
        "System maintenance windows must be respected for updates.",
        "Technical support must be contacted for system-related issues."
      ]
    }
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Book className="w-8 h-8" />
            <h2 className="text-2xl font-bold">RCCA System Rule Book</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-200 transition-colors p-2"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="mb-6">
            <p className="text-gray-600 text-sm mb-4">
              This rule book contains all the guidelines, policies, and procedures for the RCCA (Root Cause Corrective Action) system. 
              All users must follow these rules to ensure consistency and effectiveness in problem-solving and continuous improvement.
            </p>
          </div>

          <div className="grid gap-6">
            {rules.map((category, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <category.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{category.category}</h3>
                </div>
                <ul className="space-y-3">
                  {category.rules.map((rule, ruleIndex) => (
                    <li key={ruleIndex} className="flex items-start gap-3 text-gray-700">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                      <span className="text-sm leading-relaxed">{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center gap-3 mb-2">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              <h4 className="font-semibold text-blue-900">Important Notes</h4>
            </div>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• These rules are subject to updates based on organizational needs and feedback</li>
              <li>• Violations of these rules may result in restricted system access</li>
              <li>• For questions or clarifications, contact your system administrator</li>
              <li>• All changes to rules will be communicated through official channels</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RuleBook; 