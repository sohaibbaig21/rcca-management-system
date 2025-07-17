import React, { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, Users, AlertCircle, CheckCircle, X } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ExcelUploadProps {
  isAdmin: boolean;
  onUsersUploaded: (users: any[]) => void;
}

interface UserData {
  id: string;
  name: string;
  email: string;
}

const ExcelUpload: React.FC<ExcelUploadProps> = ({ isAdmin, onUsersUploaded }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [parsedUsers, setParsedUsers] = useState<UserData[]>([]);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Only show for admins
  if (!isAdmin) {
    return null;
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileUpload(files[0]);
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploadStatus('processing');
    setErrorMessage('');
    setSuccessMessage('');

    // Validate file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
      'application/vnd.ms-excel', // .xls
      'text/csv', // .csv
      'application/csv'
    ];

    if (!validTypes.includes(file.type)) {
      setErrorMessage('Please upload a valid Excel file (.xlsx, .xls) or CSV file (.csv)');
      setUploadStatus('error');
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      
      // Get the first sheet
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      
      // Convert to JSON
      const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
      
      if (jsonData.length < 2) {
        setErrorMessage('File must contain at least a header row and one data row');
        setUploadStatus('error');
        return;
      }

      // Parse the data
      const users = parseUserData(jsonData);
      
      if (users.length === 0) {
        setErrorMessage('No valid user data found. Please ensure the file contains columns for ID, Name, and Email');
        setUploadStatus('error');
        return;
      }

      setUploadedFile(file);
      setParsedUsers(users);
      setUploadStatus('success');
      setSuccessMessage(`Successfully parsed ${users.length} users from ${file.name}`);
      
      // Call the callback to update the system
      onUsersUploaded(users);
      
    } catch (error) {
      console.error('Error parsing file:', error);
      setErrorMessage('Error parsing file. Please ensure it\'s a valid Excel or CSV file');
      setUploadStatus('error');
    }
  };

  const parseUserData = (jsonData: any[]): UserData[] => {
    const users: UserData[] = [];
    const headers = jsonData[0] as string[];
    
    // Find column indices
    const idIndex = headers.findIndex(h => 
      h.toLowerCase().includes('id') || h.toLowerCase().includes('employee')
    );
    const nameIndex = headers.findIndex(h => 
      h.toLowerCase().includes('name') || h.toLowerCase().includes('full')
    );
    const emailIndex = headers.findIndex(h => 
      h.toLowerCase().includes('email') || h.toLowerCase().includes('mail')
    );

    if (idIndex === -1 || nameIndex === -1) {
      throw new Error('Required columns not found. Please ensure the file contains ID and Name columns');
    }

    // Process data rows
    for (let i = 1; i < jsonData.length; i++) {
      const row = jsonData[i] as any[];
      if (row.length > 0) {
        const id = String(row[idIndex] || '').trim();
        const name = String(row[nameIndex] || '').trim();
        const email = emailIndex !== -1 ? String(row[emailIndex] || '').trim() : `${id}@gmail.com`;

        if (id && name) {
          users.push({ id, name, email });
        }
      }
    }

    return users;
  };

  const handleClear = () => {
    setUploadedFile(null);
    setParsedUsers([]);
    setUploadStatus('idle');
    setErrorMessage('');
    setSuccessMessage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <FileSpreadsheet className="w-6 h-6 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Upload User Data (Admin Only)</h3>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragOver 
            ? 'border-blue-400 bg-blue-50' 
            : uploadStatus === 'success'
            ? 'border-green-400 bg-green-50'
            : uploadStatus === 'error'
            ? 'border-red-400 bg-red-50'
            : 'border-gray-300 bg-gray-50'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileSelect}
          className="hidden"
        />

        {uploadStatus === 'idle' && (
          <div>
            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-medium text-gray-700 mb-2">
              Drag and drop your Excel file here
            </p>
            <p className="text-gray-500 mb-4">
              or click to browse files
            </p>
            <button
              onClick={handleUploadClick}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Choose File
            </button>
            <div className="mt-4 text-sm text-gray-500">
              <p>Supported formats: .xlsx, .xls, .csv</p>
              <p>Required columns: ID, Name, Email (optional)</p>
            </div>
          </div>
        )}

        {uploadStatus === 'processing' && (
          <div>
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-lg font-medium text-gray-700">Processing file...</p>
          </div>
        )}

        {uploadStatus === 'success' && (
          <div>
            <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
            <p className="text-lg font-medium text-green-700 mb-2">Upload Successful!</p>
            <p className="text-green-600 mb-4">{successMessage}</p>
            <button
              onClick={handleClear}
              className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Upload Another File
            </button>
          </div>
        )}

        {uploadStatus === 'error' && (
          <div>
            <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
            <p className="text-lg font-medium text-red-700 mb-2">Upload Failed</p>
            <p className="text-red-600 mb-4">{errorMessage}</p>
            <button
              onClick={handleClear}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}
      </div>

      {/* Parsed Users Preview */}
      {parsedUsers.length > 0 && (
        <div className="mt-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-5 h-5 text-gray-600" />
            <h4 className="font-medium text-gray-900">Parsed Users ({parsedUsers.length})</h4>
          </div>
          <div className="bg-gray-50 rounded-lg p-4 max-h-60 overflow-y-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 font-medium text-gray-700">ID</th>
                  <th className="text-left py-2 font-medium text-gray-700">Name</th>
                  <th className="text-left py-2 font-medium text-gray-700">Email</th>
                </tr>
              </thead>
              <tbody>
                {parsedUsers.map((user, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-2 text-gray-900">{user.id}</td>
                    <td className="py-2 text-gray-900">{user.name}</td>
                    <td className="py-2 text-gray-900">{user.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExcelUpload; 