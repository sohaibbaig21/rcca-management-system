import React from 'react';
import { FileText, FileSpreadsheet } from 'lucide-react';

interface RCCAExportProps {
  rcca: any;
  employees: any[];
  onExportPDF: () => void;
  onExportExcel: () => void;
}

const RCCAExport: React.FC<RCCAExportProps> = ({ onExportPDF, onExportExcel }) => {
  return (
    <div className="flex gap-3">
      <button
        onClick={onExportPDF}
        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        title="Export as PDF"
      >
        <FileText className="w-4 h-4" />
        
      </button>
      <button
        onClick={onExportExcel}
        className="flex items-center justify-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        title="Export as Excel"
      >
        <FileSpreadsheet className="w-4 h-4" />
      </button>
    </div>
  );
};

export default RCCAExport; 