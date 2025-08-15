// THIS FILE HAS THE FUNCTIONALITY OF DOWNLOAD PDF IMPLEMENTED
// IN SHORT WHEN YOU PRESS THE SYMBOL/ICON FOR DOWNLOADING PDF AND IT POPS UP A SCREEN FOR (continued below)  
// DOWNLOADING PDF THEN AT ALL THE TEXT AND EVERYTHING THAT IS SHOWN IS WRITTEN IN THIS FILE

import React, { useRef } from 'react';
import { format } from 'date-fns';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import * as XLSX from 'xlsx';
import RCCAExport from './RCCAExport';

interface RCCADocumentViewProps {
  rcca: any;
  employees: any[];
  isViewMode?: boolean;
}

const RCCADocumentView: React.FC<RCCADocumentViewProps> = ({ rcca, employees }) => {
  const documentRef = useRef<HTMLDivElement>(null);

  const getEmployeeName = (id: string) => {
    const employee = employees.find(e => String(e.id).trim() === String(id).trim());
    return employee?.name || id;
  };

  const formatDate = (date: any) => {
    if (!date) return '';
    try {
      return format(new Date(date), 'dd/MM/yyyy');
    } catch {
      return date;
    }
  };

  const exportToPDF = async () => {
    if (!documentRef.current) return;
    
    try {
      const canvas = await html2canvas(documentRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`RCCA-${rcca.notificationNumber || rcca.id}-${formatDate(rcca.createdAt)}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    }
  };

  const exportToExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();
    
    // Create worksheet data with proper structure
    const worksheetData: any[][] = [];
    
    // Basic info
    worksheetData.push(['RCCA FORM']);
    worksheetData.push(['']);
    worksheetData.push(['Notification Number:', rcca.notificationNumber || 'N/A']);
    worksheetData.push(['Created:', formatDate(rcca.createdAt)]);
    worksheetData.push(['Status:', rcca.status || 'Draft']);
    worksheetData.push(['']);
    
    // Incident description
    worksheetData.push(['PROBLEM OR FAILURE AS REPORTED']);
    worksheetData.push([rcca.mentionProblem || 'No problem statement provided']);
    worksheetData.push(['']);
    
    // Form the team
    worksheetData.push(['FORM THE TEAM']);
    worksheetData.push(['Champion:', getEmployeeName(rcca.rccaChampion)]);
    worksheetData.push(['Department:', rcca.championDepartment || 'N/A']);
    worksheetData.push(['']);
    worksheetData.push(['Team Members:']);
    
    if (rcca.assignedMembers && Array.isArray(rcca.assignedMembers) && rcca.assignedMembers.length > 0) {
      rcca.assignedMembers.forEach((member: any) => {
        worksheetData.push([`• ${member?.name || 'N/A'} (${member?.department || 'N/A'})`]);
      });
    } else {
      worksheetData.push(['No team members assigned']);
    }
    
    worksheetData.push(['']);
    
    // Immediate actions
    worksheetData.push(['IMMEDIATE CORRECTIVE ACTIONS']);
    worksheetData.push([rcca.immediateActions || 'No immediate actions documented']);
    worksheetData.push(['']);
    
    // Problem details
    worksheetData.push(['PROBLEM DETAILS']);
    worksheetData.push(['SAP Equipment', rcca.sapEquipment || 'N/A', 'Where Happened', rcca.whereHappened || 'N/A']);
    worksheetData.push(['Problem Noticed Date', formatDate(rcca.problemNoticedDate), 'Problem Noticed Time', rcca.problemNoticedTime || 'N/A']);
    worksheetData.push(['Problem Noticed Shift', rcca.problemNoticedShift || 'N/A', '', '']);
    worksheetData.push(['Factory Name', rcca.factoryName || 'N/A', 'Error Category', rcca.errorCategory || 'N/A']);
    worksheetData.push(['Department', rcca.department || 'N/A', 'Problem Reported Date', formatDate(rcca.problemReportedDate || rcca.reportedDate)]);
    worksheetData.push(['']);
    
    // Quantities affected
    worksheetData.push(['QUANTITIES AFFECTED']);
    worksheetData.push(['Number of Lots', rcca.numberOfLots || 'N/A']);
    worksheetData.push(['Total Quantity', rcca.totalQuantity || 'N/A']);
    worksheetData.push(['Pieces Affected', rcca.piecesAffected || 'N/A']);
    worksheetData.push(['']);
    
    // Root cause analysis
    worksheetData.push(['ROOT CAUSE ANALYSIS (5-WHY METHOD)']);
    if (rcca.rootCauseAnalysis && rcca.rootCauseAnalysis.failureModes && Array.isArray(rcca.rootCauseAnalysis.failureModes)) {
      rcca.rootCauseAnalysis.failureModes.forEach((fm: any, index: number) => {
        worksheetData.push([`Failure Mode ${index + 1}: ${fm?.failureMode || 'N/A'}`]);
        if (fm?.whys && Array.isArray(fm.whys)) {
          fm.whys.forEach((whyObj: any, whyIndex: number) => {
            worksheetData.push([`Why ${whyIndex + 1}: ${whyObj?.why || 'N/A'}`]);
            if (whyObj?.reasons && Array.isArray(whyObj.reasons) && whyObj.reasons.length > 0) {
              whyObj.reasons.forEach((reason: any, reasonIndex: number) => {
                worksheetData.push([`  Reason ${reasonIndex + 1}: ${reason?.text || 'N/A'}`]);
              });
            }
          });
        }
        if (fm?.howAvoided) {
          worksheetData.push([`How could this be avoided: ${fm.howAvoided}`]);
        }
        worksheetData.push(['']);
      });
    } else {
      worksheetData.push(['No failure modes documented']);
    }
    worksheetData.push(['']);
    
    // Causes & effects analysis
    worksheetData.push(['CAUSES & EFFECTS ANALYSIS (5M METHOD)']);
    if (rcca.causeEffectDetails && typeof rcca.causeEffectDetails === 'object') {
      let hasData = false;
      Object.entries(rcca.causeEffectDetails).forEach(([category, items]: [string, any]) => {
        if (items && Array.isArray(items) && items.length > 0) {
          hasData = true;
          worksheetData.push([`${category}:`]);
          items.forEach((item: any, index: number) => {
            worksheetData.push([`  Potential Reason ${index + 1}: ${item?.reason || 'N/A'}`]);
            worksheetData.push([`  Cause: ${item?.isCause === true ? 'Yes' : item?.isCause === false ? 'No' : 'Not Determined'}`]);
            if (item?.isCause === true && item?.responsibility) {
              worksheetData.push([`  Responsibility: ${item.responsibility}`]);
            }
            if (item?.isCause === true && item?.impact) {
              worksheetData.push([`  Impact Detail: ${item.impact}`]);
            }
            worksheetData.push(['']);
          });
        }
      });
      if (!hasData) {
        worksheetData.push(['No causes and effects analysis provided']);
      }
    } else {
      worksheetData.push(['No causes and effects analysis provided']);
    }
    worksheetData.push(['']);
    
    // Required at customer
    worksheetData.push(['REQUIRED AT CUSTOMER']);
    if (rcca.customerSorting || rcca.customerRework || rcca.customerReplacement) {
      if (rcca.customerSorting) worksheetData.push([`Sorting: ${rcca.customerSorting}`]);
      if (rcca.customerRework) worksheetData.push([`Rework: ${rcca.customerRework}`]);
      if (rcca.customerReplacement) worksheetData.push([`Replacement: ${rcca.customerReplacement}`]);
    } else {
      worksheetData.push(['No customer requirements specified']);
    }
    worksheetData.push(['']);
    
    // Required at manufacturer
    worksheetData.push(['REQUIRED AT MANUFACTURER']);
    if (rcca.manufacturerSorting || rcca.manufacturerRework || rcca.manufacturerReplacement) {
      if (rcca.manufacturerSorting) worksheetData.push([`Sorting: ${rcca.manufacturerSorting}`]);
      if (rcca.manufacturerRework) worksheetData.push([`Rework: ${rcca.manufacturerRework}`]);
      if (rcca.manufacturerReplacement) worksheetData.push([`Replacement: ${rcca.manufacturerReplacement}`]);
    } else {
      worksheetData.push(['No manufacturer requirements specified']);
    }
    worksheetData.push(['']);
    
    // Required on parts in transit
    worksheetData.push(['REQUIRED ON PARTS IN TRANSIT']);
    if (rcca.inTransitPreDelivery || rcca.inTransitSorting || rcca.inTransitRework || (rcca.inTransitActions && Array.isArray(rcca.inTransitActions) && rcca.inTransitActions.length > 0)) {
      if (rcca.inTransitPreDelivery) worksheetData.push([`Pre-Delivery: ${rcca.inTransitPreDelivery}`]);
      if (rcca.inTransitSorting) worksheetData.push([`Sorting: ${rcca.inTransitSorting}`]);
      if (rcca.inTransitRework) worksheetData.push([`Rework: ${rcca.inTransitRework}`]);
      if (rcca.inTransitActions && Array.isArray(rcca.inTransitActions) && rcca.inTransitActions.length > 0) {
        rcca.inTransitActions.forEach((action: any, index: number) => {
          worksheetData.push([`Action ${index + 1}: ${action?.action || 'N/A'}`]);
          if (action?.implementedBy) worksheetData.push([`  Implemented By: ${action.implementedBy}`]);
          if (action?.verifiedBy) worksheetData.push([`  Verified By: ${action.verifiedBy}`]);
        });
      }
      if (rcca.inTransitImplementedBy) worksheetData.push([`Implemented By: ${rcca.inTransitImplementedBy}`]);
      if (rcca.inTransitVerifiedBy) worksheetData.push([`Verified By: ${rcca.inTransitVerifiedBy}`]);
    } else {
      worksheetData.push(['No in-transit requirements specified']);
    }
    worksheetData.push(['']);
    
    // Actions required for permanent solution
    worksheetData.push(['ACTIONS REQUIRED FOR A PERMANENT SOLUTION']);
    if (rcca.permanentActions && Array.isArray(rcca.permanentActions) && rcca.permanentActions.length > 0) {
      rcca.permanentActions.forEach((action: any, index: number) => {
        worksheetData.push([`Action ${index + 1}:`]);
        if (action?.actionsToImplement) worksheetData.push([`  Actions to Implement: ${action.actionsToImplement}`]);
        if (action?.dateImplemented) worksheetData.push([`  Date Implemented: ${action.dateImplemented}`]);
        if (action?.championName) worksheetData.push([`  Champion: ${action.championName}`]);
        if (action?.verifiedBy) worksheetData.push([`  Verified By: ${action.verifiedBy}`]);
        if (action?.verificationMethod) worksheetData.push([`  Verification Method: ${action.verificationMethod}`]);
        if (action?.relatedFailureModes && Array.isArray(action.relatedFailureModes) && action.relatedFailureModes.length > 0) {
          worksheetData.push([`  Related Failure Modes: ${action.relatedFailureModes.join(', ')}`]);
        }
        worksheetData.push(['']);
      });
    } else {
      worksheetData.push(['No permanent actions documented']);
    }
    worksheetData.push(['']);
    
    // Final sections
    worksheetData.push(['CORRECTIVE ACTIONS']);
    worksheetData.push([rcca.correctiveActions || 'No corrective actions documented']);
    worksheetData.push(['']);
    
    worksheetData.push(['PREVENTIVE ACTIONS']);
    worksheetData.push([rcca.preventiveActions || 'No preventive actions documented']);
    worksheetData.push(['']);
    
    worksheetData.push(['VERIFICATION']);
    worksheetData.push([rcca.verification || 'No verification documented']);
    worksheetData.push(['']);
    
    worksheetData.push(['MANAGEMENT APPROVALS']);
    worksheetData.push(['Manager QA', getEmployeeName(rcca.managerQA)]);
    worksheetData.push(['Head Production', getEmployeeName(rcca.headProduction)]);
    worksheetData.push(['Head Quality', getEmployeeName(rcca.headQuality)]);
    worksheetData.push(['']);
    
    worksheetData.push(['CLOSURE CHECKLIST']);
    worksheetData.push(['☐ Root cause analysis completed']);
    worksheetData.push(['☐ Corrective actions implemented']);
    worksheetData.push(['☐ Preventive actions implemented']);
    worksheetData.push(['☐ Verification completed']);
    worksheetData.push(['☐ Management approvals obtained']);
    worksheetData.push(['☐ Documentation completed']);
    worksheetData.push(['☐ Team notified of closure']);

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      XLSX.utils.book_append_sheet(workbook, worksheet, 'RCCA Form');
      
      XLSX.writeFile(workbook, `RCCA-${rcca.notificationNumber || rcca.id}-${formatDate(rcca.createdAt)}.xlsx`);
    } catch (error) {
      console.error('Error generating Excel:', error);
      console.error('RCCA data:', rcca);
      console.error('Error details:', error instanceof Error ? error.message : 'Unknown error');
      alert(`Error generating Excel file: ${error instanceof Error ? error.message : 'Unknown error'}. Please check the console for more details.`);
    }
  };

  return (
    <div>
      {/* Export Buttons */}
      <div style={{ 
        marginBottom: '20px', 
        display: 'flex', 
        justifyContent: 'flex-end',
        gap: '10px'
      }}>
        <RCCAExport 
          rcca={rcca}
          employees={employees}
          onExportPDF={exportToPDF}
          onExportExcel={exportToExcel}
        />
      </div>
      
      {/* Document Content */}
      <div 
        ref={documentRef}
        className="document-view" 
        style={{ 
          fontFamily: 'Arial, sans-serif',
          maxWidth: '1200px',
          margin: '0 auto',
          backgroundColor: 'white',
          padding: '20px'
        }}
      >
      {/* Header with Picture Upload Preview */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-start',
        marginBottom: '20px',
        borderBottom: '2px solid #1A75CF',
        paddingBottom: '10px'
      }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ 
            color: '#1A75CF', 
            fontSize: '24px', 
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
            RCCA FORM
          </h1>
          <div style={{ fontSize: '25px', color: '#666' }}>
            <div><strong>Notification Number:</strong> {rcca.notificationNumber || 'N/A'}</div>
            <div><strong>Created:</strong> {formatDate(rcca.createdAt)}</div>
            <div><strong>Status:</strong> {rcca.status || 'Draft'}</div>
          </div>
        </div>
        

      </div>

      {/* Incident Description with Before Images - Yellow Highlighted */}
      <div style={{
        display: 'grid',
        gap: '20px',
        marginBottom: '10px'
      }}>
        {/* Problem Statement */}
        <div style={{
          backgroundColor: '#FFF500',
          border: '2px solid #FFD700',
          padding: '15px',
          borderRadius: '5px',
          flex: '1'
        }}>
          <h3 style={{ 
            color: '#1A75CF', 
            fontSize: '24px', 
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
            PROBLEM OR FAILURE AS REPORTED
          </h3>
          <div style={{ fontSize: '20px', lineHeight: '1.4' }}>
            {rcca.mentionProblem || 'No problem statement provided'}
          </div>
        </div>

        {/* Before Images - Enhanced Size and Descriptions */}
        {rcca.beforeImages && rcca.beforeImages.length > 0 && (
          <div style={{
            minWidth: '850px',
            border: '2px solid #1A75CF',
            backgroundColor: '#F8F9FA',
            borderRadius: '18px',
            padding: '10px'
          }}>
            <div style={{ 
              fontSize: '16px', 
              fontWeight: 'bold', 
              color: '#1A75CF', 
              marginBottom: '1px',
              textAlign: 'center'
            }}>
              Before Images
            </div>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: rcca.beforeImages.length === 1 ? '1fr' : 'repeat(2, 1fr)',
              gap: '10px' 
            }}>
              {rcca.beforeImages.map((img: any, index: number) => (
                <div key={index} style={{ 
                  border: '2px solid #ddd',
                  borderRadius: '1px',
                  overflow: 'hidden',
                  backgroundColor: 'white'
                }}>
                  <img 
                    src={img.url} 
                    alt={`Before ${index + 1}`}
                    style={{
                      width: '100%',
                      height: '350px',
                      objectFit: 'cover',
                      cursor: 'pointer'
                    }}
                    onClick={() => window.open(img.url, '_blank')}
                  />
                  {img.description && (
                    <div style={{
                      padding: '10px',
                      backgroundColor: 'white',
                      fontSize: '15px',
                      color: '#333',
                      lineHeight: '1.4',
                      fontWeight: '600',
                      textAlign: 'left',
                      minHeight: '40px',
                      borderTop: '1px solid #eee'
                    }}>
                      {img.description}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

{/* Problem Details Table */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{
          backgroundColor: '#1A75CF',
          color: 'white',
          padding: '10px 15px',
          fontSize: '24px',
          fontWeight: 'bold',
          marginBottom: '10px'
        }}>
          PROBLEM DETAILS
        </div>
        
        <div style={{
          border: '1px solid #1A75CF',
          backgroundColor: 'white'
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr style={{ borderBottom: '1px solid #1A75CF' }}>
                <td style={{ padding: '10px', borderRight: '1px solid #1A75CF', width: '25%', fontWeight: 'bold' }}>
                  SAP Equipment
                </td>
                <td style={{ padding: '10px' }}>
                  {rcca.sapEquipment || 'N/A'}
                </td>
                <td style={{ padding: '10px', borderLeft: '1px solid #1A75CF', borderRight: '1px solid #1A75CF', width: '25%', fontWeight: 'bold' }}>
                  Where Happened
                </td>
                <td style={{ padding: '10px' }}>
                  {rcca.whereHappened || 'N/A'}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #1A75CF' }}>
                <td style={{ padding: '10px', borderRight: '1px solid #1A75CF', fontWeight: 'bold' }}>
                  Problem Noticed Date
                </td>
                <td style={{ padding: '10px' }}>
                  {formatDate(rcca.problemNoticedDate)}
                </td>
                <td style={{ padding: '10px', borderLeft: '1px solid #1A75CF', borderRight: '1px solid #1A75CF', fontWeight: 'bold' }}>
                  Problem Noticed Time
                </td>
                <td style={{ padding: '10px' }}>
                  {rcca.problemNoticedTime || 'N/A'}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #1A75CF' }}>
                <td style={{ padding: '10px', borderRight: '1px solid #1A75CF', fontWeight: 'bold' }}>
                  Problem Noticed Shift
                </td>
                <td style={{ padding: '10px' }}>
                  {rcca.problemNoticedShift || 'N/A'}
                </td>
                <td style={{ padding: '10px', borderLeft: '1px solid #1A75CF', borderRight: '1px solid #1A75CF', fontWeight: 'bold' }}>
                  {/* Customer Name removed */}
                </td>
                <td style={{ padding: '10px' }}>
                  {/* Customer Name removed */}
                </td>
              </tr>
              <tr style={{ borderBottom: '1px solid #1A75CF' }}>
                <td style={{ padding: '10px', borderRight: '1px solid #1A75CF', fontWeight: 'bold' }}>
                  Factory Name
                </td>
                <td style={{ padding: '10px' }}>
                  {rcca.factoryName || 'N/A'}
                </td>
                <td style={{ padding: '10px', borderLeft: '1px solid #1A75CF', borderRight: '1px solid #1A75CF', fontWeight: 'bold' }}>
                  Error Category
                </td>
                <td style={{ padding: '10px' }}>
                  {rcca.errorCategory || 'N/A'}
                </td>
              </tr>
              <tr>
                <td style={{ padding: '10px', borderRight: '1px solid #1A75CF', fontWeight: 'bold' }}>
                  Department
                </td>
                <td style={{ padding: '10px' }}>
                  {rcca.department || 'N/A'}
                </td>
                <td style={{ padding: '10px', borderLeft: '1px solid #1A75CF', borderRight: '1px solid #1A75CF', fontWeight: 'bold' }}>
                  Problem Reported Date
                </td>
                <td style={{ padding: '10px' }}>
                  {formatDate(rcca.reportedDate)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      

      {/* Quantities Affected */}
      {(rcca.numberOfLots || rcca.totalQuantity || rcca.piecesAffected) && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{
            backgroundColor: '#1A75CF',
            color: 'white',
            padding: '10px 15px',
            fontSize: '24px',
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
            QUANTITIES AFFECTED
          </div>
          
          <div style={{
            border: '1px solid #1A75CF',
            padding: '15px',
            backgroundColor: 'white'
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
              <div>
                <strong>Number of Lots:</strong> {rcca.numberOfLots || 'N/A'}
              </div>
              <div>
                <strong>Total Quantity:</strong> {rcca.totalQuantity || 'N/A'}
              </div>
              <div>
                <strong>Pieces Affected:</strong> {rcca.piecesAffected || 'N/A'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form Sections */}
      <div style={{ marginBottom: '20px' }}>
        {/* FORM THE TEAM Section */}
        <div style={{
          backgroundColor: '#1A75CF',
          color: 'white',
          padding: '10px 15px',
          fontSize: '24px',
          fontWeight: 'bold',
          marginBottom: '10px'
        }}>
          FORM THE TEAM
        </div>
        
        <div style={{
          border: '1px solid #1A75CF',
          padding: '15px',
          backgroundColor: 'white'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '24px' }}>
            <div>
              <strong>Champion:</strong> {getEmployeeName(rcca.rccaChampion)}
            </div>
            <div>
              <strong>Department:</strong> {rcca.championDepartment || 'N/A'}
            </div>
          </div>
          
          <div style={{ marginBottom: '24px' }}>
            <strong>Team Members:</strong>
            <div style={{ marginTop: '5px' }}>
              {rcca.assignedMembers && rcca.assignedMembers.length > 0 ? (
                rcca.assignedMembers.map((member: any, index: number) => (
                  <div key={index} style={{ marginBottom: '5px' }}>
                    • {member.name} ({member.department || 'N/A'})
                  </div>
                ))
              ) : (
                <div style={{ color: '#666', fontStyle: 'italic' }}>No team members assigned</div>
              )}
            </div>
          </div>
          
          {rcca.otherResources && (
            <div>
              <strong>Other Resources:</strong> {rcca.otherResources}
            </div>
          )}
        </div>
      </div>

      {/* IMMEDIATE CORRECTIVE ACTIONS Section */}
      <div style={{ marginBottom: '20px' }}>
  <div style={{
    backgroundColor: '#1A75CF',
    color: 'white',
    padding: '10px 15px',
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '10px'
  }}>
    IMMEDIATE CORRECTIVE ACTIONS
  </div>
  
  <div style={{
    border: '1px solid #1A75CF',
    padding: '15px',
    backgroundColor: 'white'
  }}>
    <div style={{ fontSize: '22px', lineHeight: '1.4' }}>
      {rcca.immediateActions || 'No immediate actions documented'}
      <div style={{
        marginTop: '15px',
        padding: '5px',
        backgroundColor: '#FFF9E6', // Light yellow background
        border: '1px solid #FFD966',
        borderRadius: '5px'
      }}>
        <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#C27D00' }}>
          Failure Mode Determined by Dawlance
        </div>
        <div style={{ fontSize: '22px', color: '#555' }}>
          Also the box for failure mode should be light yellow
        </div>
      </div>
    </div>
  </div>


        {/* REQUIRED AT MANUFACTURER Sub-section */}
        <div style={{ marginTop: '20px' }}>
          <div style={{
            backgroundColor: '#f8f9fa',
            border: '2px solid #1A75CF',
            borderRadius: '8px',
            padding: '15px'
          }}>
            <div style={{
              fontSize: '18px',
              fontWeight: 'bold',
              color: '#1A75CF',
              marginBottom: '15px',
              textAlign: 'center'
            }}>
              REQUIRED AT MANUFACTURER
            </div>
            
            {/* Three boxes for SORTING, REWORK, Replacement */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px', marginBottom: '20px' }}>
              <div style={{
                border: '1px solid #1A75CF',
                borderRadius: '5px',
                padding: '12px',
                backgroundColor: 'white',
                textAlign: 'center'
              }}>
                <div style={{ fontWeight: 'bold', color: '#1A75CF', marginBottom: '8px' }}>SORTING</div>
                <div style={{ fontSize: '13px', minHeight: '40px', lineHeight: '1.4' }}>
                  {rcca.manufacturerSorting || 'Not specified'}
                </div>
              </div>
              
              <div style={{
                border: '1px solid #1A75CF',
                borderRadius: '5px',
                padding: '12px',
                backgroundColor: 'white',
                textAlign: 'center'
              }}>
                <div style={{ fontWeight: 'bold', color: '#1A75CF', marginBottom: '8px' }}>REWORK</div>
                <div style={{ fontSize: '13px', minHeight: '40px', lineHeight: '1.4' }}>
                  {rcca.manufacturerRework || 'Not specified'}
                </div>
              </div>
              
              <div style={{
                border: '1px solid #1A75CF',
                borderRadius: '5px',
                padding: '12px',
                backgroundColor: 'white',
                textAlign: 'center'
              }}>
                <div style={{ fontWeight: 'bold', color: '#1A75CF', marginBottom: '8px' }}>REPLACEMENT</div>
                <div style={{ fontSize: '13px', minHeight: '40px', lineHeight: '1.4' }}>
                  {rcca.manufacturerReplacement || 'Not specified'}
                </div>
              </div>
            </div>

            {/* Implemented By and Verified By fields */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div style={{
                border: '1px solid #e5e7eb',
                borderRadius: '5px',
                padding: '12px',
                backgroundColor: 'white'
              }}>
                <div style={{ fontWeight: 'bold', color: '#1A75CF', marginBottom: '8px' }}>Implemented By:</div>
                <div style={{ fontSize: '13px', minHeight: '30px', lineHeight: '1.4' }}>
                  {rcca.manufacturerImplementedBy || 'Not specified'}
                </div>
              </div>
              
              <div style={{
                border: '1px solid #e5e7eb',
                borderRadius: '5px',
                padding: '12px',
                backgroundColor: 'white'
              }}>
                <div style={{ fontWeight: 'bold', color: '#1A75CF', marginBottom: '8px' }}>Verified By:</div>
                <div style={{ fontSize: '13px', minHeight: '30px', lineHeight: '1.4' }}>
                  {rcca.manufacturerVerifiedBy || 'Not specified'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      


 {/* Causes & Effects Analysis - Ishikawa Diagram */}
{(() => {
  // Show diagram if causeEffectDetails exists (even if some categories are empty)
  return rcca.causeEffectDetails && typeof rcca.causeEffectDetails === 'object';
})() && (
  <div style={{ marginBottom: '20px' }}>
    <div style={{
      backgroundColor: '#1A75CF',
      color: 'white',
      padding: '10px 15px',
      fontSize: '16px',
      fontWeight: 'bold',
      marginBottom: '10px'
    }}>
     CAUSES & EFFECTS ANALYSIS
    </div>
    
    <div style={{
      border: '1px solid #e2e8f0',
      padding: '20px',
      backgroundColor: 'white',
      minHeight: '900px',
      borderRadius: '12px',
      boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
    }}>
      {/* Enhanced Fishbone Diagram Container */}
      <div style={{
        position: 'relative',
        width: '100%',
        height: '1400px', // Increased from 900px to 1400px
        margin: '0 auto',
        backgroundColor: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '40px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05)',
        overflow: 'visible' // Changed from overflowX: 'auto' to overflow: 'visible'
      }}>
        {/* Background Grid for Alignment */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundImage: `
            linear-gradient(to right, #f1f5f9 1px, transparent 1px),
            linear-gradient(to bottom, #f1f5f9 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          opacity: 0.3,
          pointerEvents: 'none'
        }}></div>
        {/* Main Spine - Enhanced with spacing */}
        <div style={{
          position: 'absolute',
          left: '7%',
          top: '29%',
          width: '65%',
          height: '10px',
          background: 'linear-gradient(90deg, #333333, #666666)',
          borderRadius: '4px',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
          transform: 'translateY(-50%)'
        }}></div>
        
        {/* Arrow at end of spine */}
        <div style={{
          position: 'absolute',
          left: '73%',
          top: '29%',
          width: 0,
          height: 0,
          borderTop: '8px solid transparent',
          borderBottom: '8px solid transparent',
          borderLeft: '16px solid #666666',
          transform: 'translateY(-50%)'
        }}></div>
        
        {/* Fish Head - Larger Problem Box */}
        <div style={{
          position: 'absolute',
          left: '75%',
          top: '29%',
          padding: '15px 20px',
          backgroundColor: '#fff1f2',
          border: '4px solid #dc2626',
          borderRadius: '15px',
          width: '22%',
          minWidth: '200px',
          textAlign: 'center',
          boxShadow: '0 6px 12px rgba(220, 38, 38, 0.15)',
          transition: 'all 0.2s ease',
          zIndex: 10,
          transform: 'translateY(-50%)'
        }}>
          <div style={{ 
            fontWeight: '800', 
            color: '#dc2626', 
            fontSize: '18px', // Increased font size
            marginBottom: '12px',
            letterSpacing: '0.8px',
            textTransform: 'uppercase'
          }}>
            PROBLEM / DEFECT
          </div>
          <div style={{ 
            fontSize: '15px', // Increased font size
            color: '#7f1d1d', 
            lineHeight: '1.5',
            padding: '12px 0',
            fontWeight: '500'
          }}>
            {rcca.mentionProblem || rcca.problemDescription || rcca.problemStatement || 'Problem not specified'}
          </div>
        </div>
        
        {/* Category Bones with Enhanced Visuals */}
        {(() => {
          // Always show all 7 standard categories, even if empty
          const standardCategories = ['Man', 'Machine', 'Material', 'Method', 'Measure', 'Management', 'Environment'];
          const existingCategories = rcca.causeEffectDetails || {};
          
          // Combine existing data with standard categories to ensure all are displayed
          const allCategories = standardCategories.map(category => [
            category, 
            existingCategories[category] || []
          ]);
          
          return allCategories.map((categoryData: any[]) => {
            const [category, items] = categoryData;
          
          const categoryConfig: Record<string, any> = {
 'Man': { 
  side: 'top', 
  boneStartPercent: { x: 8, y: 50 }, 
  boneEndPercent: { x: 20, y: 8 },  
  labelPosPercent: { x: 20, y: 2 }, 
  color: '#3b82f6',
  accent: '#93c5fd'
},
'Machine': { 
  side: 'top', 
  boneStartPercent: { x: 32, y: 50 },
  boneEndPercent: { x: 44, y: 15 },    
  labelPosPercent: { x: 42, y: 10 },
  color: '#10b981',
  accent: '#6ee7b7'
},
'Material': { 
  side: 'top', 
  boneStartPercent: { x: 56, y: 50 },
  boneEndPercent: { x: 68, y: 15 },    
  labelPosPercent: { x: 70, y: 10 },
  color: '#f59e0b',
  accent: '#fcd34d'
},
'Method': { 
  side: 'bottom', 
  boneStartPercent: { x: 8, y: 50 }, 
  boneEndPercent: { x: 20, y: 142 },   
  labelPosPercent: { x: 20, y: 95 },  
  color: '#8b5cf6',
  accent: '#c4b5fd'
},
'Measure': { 
  side: 'bottom', 
  boneStartPercent: { x: 32, y: 50 },
  boneEndPercent: { x: 44, y: 100 },    
  labelPosPercent: { x: 46, y: 80 },
  color: '#06b6d4',
  accent: '#67e8f9'
},
// 'Management': { 
//   side: 'bottom', 
//   boneStartPercent: { x: 56, y: 50 },
//   boneEndPercent: { x: 68, y: 98 },    
//   labelPosPercent: { x: 75, y: 100 },
//   color: '#ef4444',
//   accent: '#fca5a5'
// },
// 'Environment': { 
//   side: 'bottom', 
//   boneStartPercent: { x: 72, y: 50 },
//   boneEndPercent: { x: 92, y: 98 },    
//   labelPosPercent: { x: 96, y: 100 },   
//   color: '#84cc16',
//   accent: '#bef264'
// }
         };
          const config = categoryConfig[category] || categoryConfig['Method'];
          
          // Convert percentage values to pixels based on container dimensions
          const containerWidth = 900; // Further increased width for better spacing
          const containerHeight = 800; // Height from container div
          
          const boneStart = {
            x: (config.boneStartPercent.x / 100) * containerWidth,
            y: (config.boneStartPercent.y / 100) * containerHeight
          };
          
          const boneEnd = {
            x: (config.boneEndPercent.x / 100) * containerWidth,
            y: (config.boneEndPercent.y / 100) * containerHeight
          };
          
          const labelPos = {
            x: (config.labelPosPercent.x / 100) * containerWidth,
            y: (config.labelPosPercent.y / 100) * containerHeight
          };
          
          return (
            <React.Fragment key={category}>
              {/* Enhanced Category Label */}
              <div style={{
                position: 'absolute',
                left: `${labelPos.x}px`,
                top: `${labelPos.y}px`,
                fontWeight: '700',
                fontSize: '14px',
                color: 'white',
                backgroundColor: config.color,
                padding: '6px 12px',
                border: `2px solid ${config.color}`,
                borderRadius: '20px',
                transform: 'translateX(-50%)',
                boxShadow: `0 2px 4px ${config.accent}`,
                zIndex: 2,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                {category}
              </div>
              
              {/* Enhanced Main Category Bone */}
              <div style={{
                position: 'absolute',
                left: `${boneStart.x}px`,
                top: `${boneStart.y}px`,
                width: `${Math.sqrt(Math.pow(boneEnd.x - boneStart.x, 2) + Math.pow(boneEnd.y - boneStart.y, 2))}px`,
                height: '3px',
                background: `linear-gradient(90deg, ${config.color}, ${config.accent})`,
                transformOrigin: '0 50%',
                transform: `rotate(${Math.atan2(boneEnd.y - boneStart.y, boneEnd.x - boneStart.x) * 180 / Math.PI}deg)`,
                borderRadius: '3px',
                boxShadow: `0 1px 3px ${config.accent}`
              }}></div>
              
              {/* Enhanced Cause Items */}
              {items.map((item: any, index: number) => {
                // Better distribution with more spacing
                const totalItems = items.length;
                const spacing = totalItems > 1 ? 0.7 / (totalItems - 1) : 0; // Use 70% of bone length for better distribution
                const startOffset = 0.15; // Start 15% along the bone for more space
                const progress = totalItems === 1 ? 0.5 : startOffset + (index * spacing);
                
                const itemX = boneStart.x + (boneEnd.x - boneStart.x) * progress;
                const itemY = boneStart.y + (boneEnd.y - boneStart.y) * progress;
                
                return (
                  <div key={index}>
                    {/* Small bone to cause - enhanced and longer */}
                    <div style={{
                      position: 'absolute',
                      left: `${itemX}px`,
                      top: `${itemY}px`,
                      width: '70px', // Increased from 50px to 70px for longer bones
                      height: '2px',
                      backgroundColor: config.accent,
                      transform: config.side === 'top' ? 'rotate(-30deg)' : 'rotate(30deg)',
                      transformOrigin: '0 50%',
                      borderRadius: '2px'
                    }}></div>
                    
                    {/* Enhanced Cause Text Box positioned at the end of the bone */}
                    <div style={{
                      position: 'absolute',
                      left: `${itemX + (config.side === 'top' ? 
  70 * Math.cos(-30 * Math.PI / 180) : 
  70 * Math.cos(30 * Math.PI / 180))}px`,

top: `${itemY + (config.side === 'top' ? 
  70 * Math.sin(-30 * Math.PI / 180) - 22 : 
  70 * Math.sin(30 * Math.PI / 180) - 22)}px`,
padding: '12px 16px', // Increased padding
                      backgroundColor: '#f8fafc',
                      border: '2px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '11px',
                      width: '150px', // Increased width slightly
                      minHeight: '45px', // Increased min height
                      wordWrap: 'break-word',
                      lineHeight: '1.4',
                      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.08)',
                      color: '#334155',
                      fontWeight: '500',
                      transition: 'all 0.2s ease',
                      zIndex: 1
                    }}>
                      <div style={{ fontWeight: '600' }}>
                        {item.reason || `Reason ${index + 1}`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          );
        });
        })()}
      </div>
      
      {/* Enhanced Legend */}
      <div style={{
        backgroundColor: '#f8fafc',
        border: '1px solid #cbd5e1',
        borderRadius: '6px',
        padding: '15px',
        marginTop: '20px',
        maxWidth: '350px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '10px', color: '#1e293b' }}>Legend:</div>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
          <div style={{
            width: '14px',
            height: '14px',
            backgroundColor: '#6b7280',
            borderRadius: '50%',
            marginRight: '8px'
          }}></div>
          <span style={{ fontSize: '12px', color: '#374151' }}>Potential Cause</span>
        </div>
        <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '10px', fontStyle: 'italic' }}>
          The Ishikawa (Fishbone) diagram helps identify potential causes across different categories
        </div>
      </div>
    </div>
  </div>
)}


      {/* Root Cause Analysis - Flowchart Style */}
      {rcca.rootCauseAnalysis && rcca.rootCauseAnalysis.failureModes && rcca.rootCauseAnalysis.failureModes.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{
            backgroundColor: '#1A75CF',
            color: 'white',
            padding: '10px 15px',
            fontSize: '16px',
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
          ROOT CAUSE ANALYSIS
          </div>
          
          <div style={{
            border: '1px solid #1A75CF',
            padding: '20px',
            backgroundColor: 'white',
            overflowX: 'auto'
          }}>
            {/* Unified Flowchart Container */}
            <div style={{
              position: 'relative',
              minHeight: `${(() => {
                const baseHeight = 400;
                const maxWhyLevels = Math.max(...rcca.rootCauseAnalysis.failureModes.map((fm: any) => fm.whys ? fm.whys.length : 0));
                const calculatedHeight = baseHeight + (maxWhyLevels * 180) + (rcca.rootCauseAnalysis.failureModes.length * 300);
                return Math.max(1200, calculatedHeight);
              })()}px`,
              width: '100%',
              backgroundColor: '#fafafa',
              border: '1px solid #e0e0e0',
              borderRadius: '8px',
              padding: '20px'
            }}>
              
              {/* Problem Statement Box */}
              <div style={{
                position: 'absolute',
                top: '30px',
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: '#fee2e2',
                border: '3px solid #dc2626',
                borderRadius: '10px',
                padding: '20px 25px',
                fontWeight: 'bold',
                color: '#dc2626',
                textAlign: 'center',
                maxWidth: '400px',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                fontSize: '14px',
                lineHeight: '1.4'
              }}>
                <div style={{ marginBottom: '8px', fontSize: '12px', fontWeight: 'bold', color: '#dc2626' }}>
                  PROBLEM STATEMENT
                </div>
                {rcca.mentionProblem || rcca.problemDescription || rcca.problemStatement || 'Problem not specified'}
              </div>

              {/* Arrow from Problem Statement */}
              <div style={{
                position: 'absolute',
                top: '150px',
                left: '50%',
                width: '3px',
                height: '40px',
                backgroundColor: '#374151',
                transform: 'translateX(-50%)'
              }}></div>
              <div style={{
                position: 'absolute',
                top: '190px',
                left: '50%',
                width: '0',
                height: '0',
                borderLeft: '8px solid transparent',
                borderRight: '8px solid transparent',
                borderTop: '12px solid #374151',
                transform: 'translateX(-50%)'
              }}></div>

             {/* Multiple Failure Modes Split */}
{rcca.rootCauseAnalysis.failureModes.length > 1 && (
  <div>
    {/* Horizontal line for splitting - moved down by 20px */}
    <div style={{
      position: 'absolute',
      top: '200px',  // Changed from 180px to 200px
      left: '15%',
      width: '70%',
      height: '2px',
      backgroundColor: '#374151'
    }}></div>
    
    {/* Vertical lines to each failure mode - moved down by 20px */}
    {rcca.rootCauseAnalysis.failureModes.map((_: any, index: number) => {
      const totalModes = rcca.rootCauseAnalysis.failureModes.length;
      const xPosition = 300 + (index * (70 / (totalModes - 1)));
      
      return (
        <div key={`split-${index}`} style={{
          position: 'absolute',
          top: '200px',  // Changed from 180px to 200px
          left: `${xPosition}%`,
          width: '2px',
          height: '30px',  // You might adjust this if needed
          backgroundColor: '#374151'
        }}></div>
      );
    })}
  </div>
)}

              {/* Individual Failure Mode Flows */}
              {rcca.rootCauseAnalysis.failureModes.map((fm: any, index: number) => {
                const totalModes = rcca.rootCauseAnalysis.failureModes.length;
                const xPosition = totalModes > 1 ? 10 + (index * (80 / Math.max(1, totalModes - 1))) : 50;
                const startY = totalModes > 1 ? 220 : 180;
                
                return (
                  <div key={index}>
                    {/* Failure Mode Box */}
                    <div style={{
                      position: 'absolute',
                      top: `${startY}px`,
                      left: `${xPosition}%`,
                      transform: 'translateX(-50%)',
                      backgroundColor: '#fef3c7',
                      border: '2px solid #f59e0b',
                      borderRadius: '8px',
                      padding: '8px 16px',
                      fontWeight: 'bold',
                      color: '#92400e',
                      textAlign: 'center',
                      width: '220px',
                      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                      fontSize: '12px',
                      lineHeight: '1.0'
                    }}>
                      <div style={{ marginBottom: '5px', fontSize: '10px', fontWeight: 'bold', color: '#78350f' }}>
                        FAILURE MODE {index + 1}
                      </div>
                      {fm.failureMode}
                    </div>

                    {/* Arrow from Failure Mode to First Why */}
                    <div style={{
                      position: 'absolute',
                      top: `${startY + 65}px`,
                      left: `${xPosition}%`,
                      width: '2px',
                      height: '25px',
                      backgroundColor: '#374151',
                      transform: 'translateX(-50%)'
                    }}></div>
                    <div style={{
                      position: 'absolute',
                      top: `${startY + 90}px`,
                      left: `${xPosition}%`,
                      width: '0',
                      height: '0',
                      borderLeft: '6px solid transparent',
                      borderRight: '6px solid transparent',
                      borderTop: '10px solid #374151',
                      transform: 'translateX(-50%)'
                    }}></div>

                    {/* Why Questions Flow for this Failure Mode */}
                    {fm.whys && fm.whys.map((whyObj: any, whyIndex: number) => {
                      // Calculate cumulative spacing for accurate positioning
                      let cumulativeSpacing = 0;
                      for (let i = 0; i < whyIndex; i++) {
                        const prevWhyHasReasons = fm.whys[i].reasons && fm.whys[i].reasons.length > 0;
                        cumulativeSpacing += prevWhyHasReasons ? 150 : 120;
                      }
                      
                      const yPosition = startY + 105 + cumulativeSpacing;
                      
                      return (
                        <React.Fragment key={whyIndex}>
                          {/* Why Question Box */}
                          <div style={{
                            position: 'absolute',
                            top: `${yPosition}px`,
                            left: `${xPosition}%`,
                            transform: 'translateX(-50%)',
                            backgroundColor: '#dbeafe',
                            border: '2px solid #3b82f6',
                            borderRadius: '8px',
                            padding: '10px 14px',
                            fontWeight: 'bold',
                            color: '#1e40af',
                            textAlign: 'center',
                            width: '200px',
                            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                            fontSize: '11px',
                            lineHeight: '1.3'
                          }}>
                            <div style={{ marginBottom: '4px', fontSize: '10px', fontWeight: 'bold', color: '#6b7280' }}>
                              WHY {whyIndex + 1}?
                            </div>
                            {whyObj.why}
                          </div>

                          {/* Arrow from Why Question (not for last Why if it has a solution) */}
                          {!(whyIndex === fm.whys.length - 1 && fm.howAvoided) && (
                            <div>
                              <div style={{
                                position: 'absolute',
                                top: `${yPosition + 60}px`,
                                left: `${xPosition}%`,
                                width: '2px',
                                height: '50px',
                                backgroundColor: '#374151',
                                transform: 'translateX(-50%)'
                              }}></div>
                              <div style={{
                                position: 'absolute',
                                top: `${yPosition + 80}px`,
                                left: `${xPosition}%`,
                                width: '0',
                                height: '0',
                                borderLeft: '6px solid transparent',
                                borderRight: '6px solid transparent',
                                borderTop: '10px solid #374151',
                                transform: 'translateX(-50%)'
                              }}></div>
                            </div>
                          )}

                          {/* Reasons branching from Why */}
                          {whyObj.reasons && whyObj.reasons.length > 0 && (
                            <div>
                              {/* Vertical line to horizontal connector */}
                              <div style={{
                                position: 'absolute',
                                top: `${yPosition + 90}px`,
                                left: `${xPosition}%`,
                                width: '2px',
                                height: '20px',
                                backgroundColor: '#6b7280',
                                transform: 'translateX(-50%)'
                              }}></div>
                              
                              {/* Horizontal line to reasons */}
                              <div style={{
                                position: 'absolute',
                                top: `${yPosition + 110}px`,
                                left: `${Math.max(5, xPosition - 20)}%`,
                                width: `${totalModes > 1 ? 25 : 35}%`,
                                height: '1px',
                                backgroundColor: '#6b7280',
                                zIndex: 1
                              }}></div>
                              
                              {/* Reason boxes */}
                              {whyObj.reasons.map((reason: any, reasonIndex: number) => {
                                const connectorWidth = totalModes > 1 ? 25 : 35;
                                const reasonSpacing = connectorWidth / Math.max(1, whyObj.reasons.length - 1);
                                const reasonX = Math.max(5, xPosition - 20) + (reasonIndex * reasonSpacing);
                                
                                return (
                                  <div key={reasonIndex}>
                                    {/* Vertical line to reason */}
                                    <div style={{
                                      position: 'absolute',
                                      top: `${yPosition + 110}px`,
                                      left: `${reasonX}%`,
                                      width: '1px',
                                      height: '15px',
                                      backgroundColor: '#6b7280'
                                    }}></div>
                                    
                                    {/* Reason box - improved styling */}
                                    <div style={{
                                      position: 'absolute',
                                      top: `${yPosition + 145}px`,
                                      left: `${reasonX}%`,
                                      transform: 'translateX(-50%)',
                                      backgroundColor: '#f0f9ff',
                                      border: '1px solid #0ea5e9',
                                      borderRadius: '4px',
                                      padding: totalModes > 1 ? '8px 10px' : '8px 10px',
                                      fontSize: '10px',
                                      color: '#0c4a6e',
                                      width: '110px',
                                      textAlign: 'center',
                                      lineHeight: '1.2',
                                      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
                                      zIndex: 2
                                    }}>
                                      {reason.text}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Arrow to next Why (only between Why questions, never from last Why) */}
                          {whyIndex < fm.whys.length - 1 && (
                            <div>
                              <div style={{
                                position: 'absolute',
                                top: `${yPosition + (whyObj.reasons && whyObj.reasons.length > 0 ? 110 : 85)}px`,
                                left: `${xPosition}%`,
                                width: '2px',
                                height: `${whyObj.reasons && whyObj.reasons.length > 0 ? 35 : 25}px`,
                                backgroundColor: '#374151',
                                transform: 'translateX(-50%)'
                              }}></div>
                              <div style={{
                                position: 'absolute',
                                top: `${yPosition + (whyObj.reasons && whyObj.reasons.length > 0 ? 145 : 110)}px`,
                                left: `${xPosition}%`,
                                width: '0',
                                height: '0',
                                borderLeft: '5px solid transparent',
                                borderRight: '5px solid transparent',
                                borderTop: '8px solid #374151',
                                transform: 'translateX(-50%)'
                              }}></div>
                            </div>
                          )}

                        </React.Fragment>
                      );
                    })}

                    {/* Arrow to Solution */}
                    {fm.whys && fm.whys.length > 0 && fm.howAvoided && (
                      <div>
                        {(() => {
                          // Calculate position of last Why using cumulative spacing
                          const lastWhyIndex = fm.whys.length - 1;
                          let cumulativeSpacing = 0;
                          for (let i = 0; i < lastWhyIndex; i++) {
                            const prevWhyHasReasons = fm.whys[i].reasons && fm.whys[i].reasons.length > 0;
                            cumulativeSpacing += prevWhyHasReasons ? 150 : 120;
                          }
                          
                          const lastWhyPosition = startY + 105 + cumulativeSpacing;
                          const lastWhyHasReasons = fm.whys[lastWhyIndex].reasons && fm.whys[lastWhyIndex].reasons.length > 0;
                          // Use the same positioning logic as connecting lines between Why questions
                          const arrowStartY = lastWhyPosition + (lastWhyHasReasons ? 110 : 85);
                          
                          return (
                            <div>
                              <div style={{
                                position: 'absolute',
                                top: `${arrowStartY}px`,
                                left: `${xPosition}%`,
                                width: '3px',
                                height: '30px',
                                backgroundColor: '#16a34a',
                                transform: 'translateX(-50%)'
                              }}></div>
                              <div style={{
                                position: 'absolute',
                                top: `${arrowStartY + 30}px`,
                                left: `${xPosition}%`,
                                width: '0',
                                height: '0',
                                borderLeft: '8px solid transparent',
                                borderRight: '8px solid transparent',
                                borderTop: '12px solid #16a34a',
                                transform: 'translateX(-50%)'
                              }}></div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {/* Solution Box */}
                    {fm.howAvoided && (
                      <React.Fragment>
                        <div style={{
                          position: 'absolute',
                          top: `${(() => {
                            if (!fm.whys || fm.whys.length === 0) return startY + 100;
                            
                            // Calculate position to match the new arrow positioning exactly
                            const lastWhyIndex = fm.whys.length - 1;
                            let cumulativeSpacing = 0;
                            for (let i = 0; i < lastWhyIndex; i++) {
                              const prevWhyHasReasons = fm.whys[i].reasons && fm.whys[i].reasons.length > 0;
                              cumulativeSpacing += prevWhyHasReasons ? 150 : 120;
                            }
                            
                            const lastWhyPosition = startY + 105 + cumulativeSpacing;
                            const lastWhyHasReasons = fm.whys[lastWhyIndex].reasons && fm.whys[lastWhyIndex].reasons.length > 0;
                            // Use the same positioning logic as arrows between Why questions
                            const arrowStartY = lastWhyPosition + (lastWhyHasReasons ? 110 : 85);
                            const arrowHeight = 42; // Arrow height (30px) + arrow tip (12px)
                            
                            return arrowStartY + arrowHeight;
                          })()}px`,
                          left: `${xPosition}%`,
                          transform: 'translateX(-50%)',
                          backgroundColor: '#dcfce7',
                          border: '3px solid #16a34a',
                          borderRadius: '10px',
                          padding: '15px 18px',
                          fontWeight: 'bold',
                          color: '#15803d',
                          textAlign: 'center',
                          width: '240px',
                          boxShadow: '0 4px 8px rgba(22, 163, 74, 0.2)',
                          fontSize: '12px',
                          lineHeight: '1.4'
                        }}>
                          <div style={{ marginBottom: '8px', fontSize: '11px', fontWeight: 'bold', color: '#16a34a', textTransform: 'uppercase' }}>
                            How could it be avoided?
                          </div>                        <div style={{ fontStyle: 'italic', marginBottom: '6px', color: '#15803d', fontSize: '11px' }}>
                            
                          </div>
                          <div style={{ fontWeight: 'normal', fontSize: '12px', color: '#166534' }}>
                            {fm.howAvoided}
                          </div>
                        </div>

                        {/* Video Explanation Box for Failure Mode 2 */}
                        {index === 1 && (
                          <React.Fragment>
                            {/* Arrow from Solution to Video Explanation */}
                            <div style={{
                              position: 'absolute',
                              top: `${(() => {
                                if (!fm.whys || fm.whys.length === 0) return startY + 10;
                                
                                const lastWhyIndex = fm.whys.length - 1;
                                let cumulativeSpacing = 0;
                                for (let i = 0; i < lastWhyIndex; i++) {
                                  const prevWhyHasReasons = fm.whys[i].reasons && fm.whys[i].reasons.length > 0;
                                  cumulativeSpacing += prevWhyHasReasons ? 150 : 120;
                                }
                                
                                const lastWhyPosition = startY + 105 + cumulativeSpacing;
                                const lastWhyHasReasons = fm.whys[lastWhyIndex].reasons && fm.whys[lastWhyIndex].reasons.length > 0;
                                const arrowStartY = lastWhyPosition + (lastWhyHasReasons ? 110 : 85);
                                const arrowHeight = 40;
                                
                                return arrowStartY + arrowHeight + 110; // Position after solution box
                              })()}px`,
                              left: `${xPosition}%`,
                              width: '3px',
                              height: '80px',
                              backgroundColor: '#9333ea',
                              transform: 'translateX(-50%)'
                            }}></div>
                            
                            {/* Arrow tip */}
                            <div style={{
                              position: 'absolute',
                              top: `${(() => {
                                if (!fm.whys || fm.whys.length === 0) return startY + 100;
                                
                                const lastWhyIndex = fm.whys.length - 1;
                                let cumulativeSpacing = 0;
                                for (let i = 0; i < lastWhyIndex; i++) {
                                  const prevWhyHasReasons = fm.whys[i].reasons && fm.whys[i].reasons.length > 0;
                                  cumulativeSpacing += prevWhyHasReasons ? 150 : 120;
                                }
                                
                                const lastWhyPosition = startY + 105 + cumulativeSpacing;
                                const lastWhyHasReasons = fm.whys[lastWhyIndex].reasons && fm.whys[lastWhyIndex].reasons.length > 0;
                                const arrowStartY = lastWhyPosition + (lastWhyHasReasons ? 110 : 85);
                                const arrowHeight = 115;
                                
                                return arrowStartY + arrowHeight + 110; // Position at end of arrow
                              })()}px`,
                              left: `${xPosition}%`,
                              width: '0',
                              height: '0',
                              borderLeft: '8px solid transparent',
                              borderRight: '8px solid transparent',
                              borderTop: '12px solid #9333ea',
                              transform: 'translateX(-50%)'
                            }}></div>

                            {/* Video Explanation Box */}
                            <div style={{
                              position: 'absolute',
                              top: `${(() => {
                                if (!fm.whys || fm.whys.length === 0) return startY + 100;
                                
                                const lastWhyIndex = fm.whys.length - 1;
                                let cumulativeSpacing = 0;
                                for (let i = 0; i < lastWhyIndex; i++) {
                                  const prevWhyHasReasons = fm.whys[i].reasons && fm.whys[i].reasons.length > 0;
                                  cumulativeSpacing += prevWhyHasReasons ? 150 : 120;
                                }
                                
                                const lastWhyPosition = startY + 105 + cumulativeSpacing;
                                const lastWhyHasReasons = fm.whys[lastWhyIndex].reasons && fm.whys[lastWhyIndex].reasons.length > 0;
                                const arrowStartY = lastWhyPosition + (lastWhyHasReasons ? 110 : 85);
                                const arrowHeight = 42;
                                
                                return arrowStartY + arrowHeight + 200; // Position after arrow
                              })()}px`,
                              left: `${xPosition}%`,
                              transform: 'translateX(-50%)',
                              backgroundColor: '#f3e8ff',
                              border: '3px solid #9333ea',
                              borderRadius: '10px',
                              padding: '15px 18px',
                              fontWeight: 'bold',
                              color: '#6b21a8',
                              textAlign: 'center',
                              width: '220px',
                              boxShadow: '0 4px 8px rgba(147, 51, 234, 0.2)',
                              fontSize: '12px',
                              lineHeight: '1.4'
                            }}>
                              <div style={{ marginBottom: '8px', fontSize: '11px', fontWeight: 'bold', color: '#9333ea', textTransform: 'uppercase' }}>
                                📹 Video Explanation
                              </div>
                              <div style={{ fontWeight: 'normal', fontSize: '11px', color: '#7c3aed', fontStyle: 'italic' }}>
                                Detailed video walkthrough available
                              </div>
                            </div>
                          </React.Fragment>
                        )}
                      </React.Fragment>
                    )}
                  </div>
                );
              })}
              {/* Enhanced Legend */}
              <div style={{
                position: 'absolute',
                bottom: '15px',
                right: '15px',
                backgroundColor: 'white',
                border: '1px solid #d1d5db',
                borderRadius: '6px',
                padding: '12px',
                fontSize: '10px',
                maxWidth: '220px',
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#374151' }}>Legend:</div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: '#dc2626', marginRight: '6px', borderRadius: '2px' }}></div>
                  <span>Problem Statement</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: '#f59e0b', marginRight: '6px', borderRadius: '2px' }}></div>
                  <span>Failure Modes</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: '#3b82f6', marginRight: '6px', borderRadius: '2px' }}></div>
                  <span>Why Questions</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: '#0ea5e9', marginRight: '6px', borderRadius: '2px' }}></div>
                  <span>Reasons</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: '#16a34a', marginRight: '6px', borderRadius: '2px' }}></div>
                  <span>Solutions</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <div style={{ width: '12px', height: '12px', backgroundColor: '#9333ea', marginRight: '6px', borderRadius: '2px' }}></div>
                  <span>Video Explanation</span>
                </div>
              </div>
            </div>
          </div>
        </div>
             )}


{/* Fallback Simple Causes & Effects Display - if visual diagram doesn't work but we have data */}
{false && rcca.causeEffectDetails && Object.keys(rcca.causeEffectDetails).length > 0 && 
 !Object.keys(rcca.causeEffectDetails).some(category => 
  rcca.causeEffectDetails[category] && rcca.causeEffectDetails[category].length > 0
) && (
  <div style={{ marginBottom: '20px' }}>
    <div style={{
      backgroundColor: '#1A75CF',
      color: 'white',
      padding: '10px 15px',
      fontSize: '16px',
      fontWeight: 'bold',
      marginBottom: '10px'
    }}>
      CAUSES & EFFECTS ANALYSIS
    </div>
    
    <div style={{
      border: '1px solid #1A75CF',
      padding: '15px',
      backgroundColor: 'white'
    }}>
      <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
        {Object.entries(rcca.causeEffectDetails).map(([category, items]: [string, any]) => {
          if (!items || items.length === 0) return (
            <div key={category} style={{ marginBottom: '15px' }}>
              <h4 style={{ color: '#4169E1', marginBottom: '5px' }}>{category}</h4>
              <div style={{ marginLeft: '10px', color: '#666', fontStyle: 'italic' }}>
                No items documented for this category
              </div>
            </div>
          );
          
          return (
            <div key={category} style={{ marginBottom: '20px' }}>
              <h4 style={{ color: '#4169E1', marginBottom: '10px' }}>{category}</h4>
              <div style={{ marginLeft: '10px' }}>
                {items.map((item: any, index: number) => (
                  <div key={index} style={{ 
                    marginBottom: '10px', 
                    padding: '8px', 
                    backgroundColor: '#f9f9f9',
                    borderLeft: '3px solid #4169E1',
                    borderRadius: '3px'
                  }}>
                    <div><strong>Potential Reason {index + 1}:</strong> {item.reason || 'N/A'}</div>
                    <div><strong>Cause:</strong> {item.isCause === true ? 'Yes' : item.isCause === false ? 'No' : 'Not Determined'}</div>
                    {item.isCause === true && item.responsibility && (
                      <div><strong>Responsibility:</strong> {item.responsibility}</div>
                    )}
                    {item.isCause === true && item.impact && (
                      <div><strong>Impact Detail:</strong> {item.impact}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  </div>
)}

       {/* Required at Manufacturer */}
       {(rcca.manufacturerSorting || rcca.manufacturerRework || rcca.manufacturerReplacement) && (
         <div style={{ marginBottom: '20px' }}>
           <div style={{
             backgroundColor: '#1A75CF',
             color: 'white',
             padding: '10px 15px',
             fontSize: '16px',
             fontWeight: 'bold',
             marginBottom: '10px'
           }}>
             REQUIRED AT MANUFACTURER
           </div>
           
           <div style={{
             border: '1px solid #1A75CF',
             padding: '15px',
             backgroundColor: 'white'
           }}>
             <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
               {rcca.manufacturerSorting && (
                 <div style={{ marginBottom: '10px' }}>
                   <strong>Sorting:</strong> {rcca.manufacturerSorting}
                 </div>
               )}
               {rcca.manufacturerRework && (
                 <div style={{ marginBottom: '10px' }}>
                   <strong>Rework:</strong> {rcca.manufacturerRework}
                 </div>
               )}
               {rcca.manufacturerReplacement && (
                 <div style={{ marginBottom: '10px' }}>
                   <strong>Replacement:</strong> {rcca.manufacturerReplacement}
                 </div>
               )}
             </div>
           </div>
         </div>
       )}

       {/* Required on parts In transit */}
       {(rcca.inTransitPreDelivery || rcca.inTransitSorting || rcca.inTransitRework || (rcca.inTransitActions && rcca.inTransitActions.length > 0)) && (
         <div style={{ marginBottom: '20px' }}>
           <div style={{
             backgroundColor: '#1A75CF',
             color: 'white',
             padding: '10px 15px',
             fontSize: '16px',
             fontWeight: 'bold',
             marginBottom: '10px'
           }}>
             REQUIRED ON PARTS IN TRANSIT
           </div>
           
           <div style={{
             border: '1px solid #1A75CF',
             padding: '15px',
             backgroundColor: 'white'
           }}>
             <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
               {rcca.inTransitPreDelivery && (
                 <div style={{ marginBottom: '10px' }}>
                   <strong>Pre-Delivery:</strong> {rcca.inTransitPreDelivery}
                 </div>
               )}
               {rcca.inTransitSorting && (
                 <div style={{ marginBottom: '10px' }}>
                   <strong>Sorting:</strong> {rcca.inTransitSorting}
                 </div>
               )}
               {rcca.inTransitRework && (
                 <div style={{ marginBottom: '10px' }}>
                   <strong>Rework:</strong> {rcca.inTransitRework}
                 </div>
               )}
               {rcca.inTransitActions && rcca.inTransitActions.length > 0 && (
                 <div style={{ marginBottom: '10px' }}>
                   <strong>Actions:</strong>
                   <div style={{ marginLeft: '20px', marginTop: '5px' }}>
                     {rcca.inTransitActions.map((action: any, index: number) => (
                       <div key={index} style={{ marginBottom: '5px' }}>
                         <strong>Action {index + 1}:</strong> {action.action}
                         {action.implementedBy && (
                           <div style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                             <strong>Implemented By:</strong> {action.implementedBy}
                           </div>
                         )}
                         {action.verifiedBy && (
                           <div style={{ marginLeft: '10px', fontSize: '12px', color: '#666' }}>
                             <strong>Verified By:</strong> {action.verifiedBy}
                           </div>
                         )}
                       </div>
                     ))}
                   </div>
                 </div>
               )}
               {rcca.inTransitImplementedBy && (
                 <div style={{ marginBottom: '10px' }}>
                   <strong>Implemented By:</strong> {rcca.inTransitImplementedBy}
                 </div>
               )}
               {rcca.inTransitVerifiedBy && (
                 <div style={{ marginBottom: '10px' }}>
                   <strong>Verified By:</strong> {rcca.inTransitVerifiedBy}
                 </div>
               )}
             </div>
           </div>
         </div>
               )}

       {/* Actions Required for a Permanent Solution with After Images */}
{rcca.permanentActions && rcca.permanentActions.length > 0 && (
<div style={{ marginBottom: '40px' }}>
  <div style={{
    backgroundColor: '#1A75CF',
    color: 'white',
    padding: '10px 15px',
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '10px'
  }}>
    Actions required for a PERMANENT IRREVERSIBLE Solution
  </div>

  {/* Tree Layout */}
  <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
    {rcca.permanentActions.map((action: any, index: number) => {
      const branchCount = index === 2 ? 1 : 3; // Example: custom branch counts

      return (
        <div key={index} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          
          {/* Parent Node */}
          <div style={{
            position: 'relative',
            border: '10px solid #FFD966',
            borderRadius: '00px',
            padding: '20px 40px',
            backgroundColor: '#FFF9E6',
            boxShadow: '0 4px 10px rgba(0,0,0,0.05)',
            fontWeight: 'bold',
            fontSize: '22px',
            color: '#C27D00',
            textAlign: 'center'
          }}>
            How could it be avoided {index + 1}
            {/* Connector line down */}
            {branchCount > 0 && (
              <div style={{
                position: 'absolute',
                bottom: '-20px',
                left: '50%',
                width: '10px',
                height: '20px',
                backgroundColor: '#FFD966',
                transform: 'translateX(-50%)'
              }} />
            )}
          </div>

          {/* Child Branches */}
          {branchCount > 0 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
              gap: '40px',
              position: 'relative',
              marginTop: '20px'
            }}>
              {/* Horizontal connector line */}
              <div style={{
                position: 'absolute',
                top: '0',
                left: '0',
                right: '0',
                height: '5px',
                backgroundColor: '#FFD966',
                zIndex: '0'
              }} />

              {Array.from({ length: branchCount }).map((_, branchIndex) => (
                <div key={branchIndex} style={{
                  border: '1px solid #FFD966',
                  borderRadius: '8px',
                  padding: '10px',
                  backgroundColor: '#FFFFFF',
                  borderLeft: '6px solid #FFD966',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                  width: '400px',
                  zIndex: '1'
                }}>
                  <div style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: '#C27D00',
                    marginBottom: '10px'
                  }}>
                    Action {branchIndex + 1}
                  </div>
                  <div style={{ fontSize: '16px', color: '#555' }}>
                    <div style={{ marginBottom: '8px' }}>
                      <strong>Actions to Implement:</strong> {action.actionsToImplement || 'TBD'}
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <strong>Plan Date:</strong> {action.planDate || 'TBD'}
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <strong>Champion Name:</strong> {action.championName || 'TBD'}
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <strong>Verified On:</strong> {action.verifiedOn || 'TBD'}
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <strong>Verification Method:</strong> {action.verificationMethod || 'TBD'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    })}
  </div>


    {/* After Images Section */}
    {rcca.afterImages && rcca.afterImages.length > 0 && (
      <div style={{
        display: 'grid',
        minWidth: '350px',
        border: '2px solid #1A75CF',
        backgroundColor: '#F8F9FA',
        borderRadius: '8px',
        padding: '15px',
        gap: '15px',
        marginTop: '50px'
      }}>
        <div style={{
          fontSize: '20px',
          fontWeight: 'bold',
          color: '#1A75CF',
          marginBottom: '15px',
          textAlign: 'center'
        }}>
          After Images
        </div>
        <div style={{
          display: 'grid',
          gridTemplateColumns: rcca.afterImages.length === 1 ? '1fr' : 'repeat(2, 1fr)',
          gap: '15px'
        }}>
          {rcca.afterImages.map((img: any, index: number) => (
            <div key={index} style={{
              border: '2px solid #ddd',
              borderRadius: '8px',
              overflow: 'hidden',
              backgroundColor: 'white'
            }}>
              <img
                src={img.url}
                alt={`After ${index + 1}`}
                style={{
                  width: '100%',
                  height: '350px',
                  objectFit: 'cover',
                  cursor: 'pointer'
                }}
                onClick={() => window.open(img.url, '_blank')}
              />
              {img.description && (
                <div style={{
                  padding: '10px',
                  backgroundColor: 'white',
                  fontSize: '15px',
                  color: '#333',
                  lineHeight: '1.4',
                  fontWeight: '700',
                  textAlign: 'left',
                  minHeight: '40px',
                  borderTop: '1px solid #eee'
                }}>
                  {img.description}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
)}

    
{/* Validating the Solution Section */}
<div style={{ marginBottom: '20px' }}>
  <div style={{
    backgroundColor: '#1A75CF',
    color: 'white',
    padding: '10px 15px',
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '10px'
  }}>
    VALIDATING THE SOLUTION
  </div>
  
  <div style={{
    border: '1px solid #1A75CF',
    padding: '15px',
    backgroundColor: 'white'
  }}>
    <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
      {/* Actions Taken */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Actions Taken</h4>
        <div style={{
          border: '1px solid #e5e7eb',
          borderRadius: '4px',
          padding: '10px',
          backgroundColor: '#f9fafb',
          minHeight: '40px'
        }}>
          {rcca.validationActionsTaken || '(as safety Two extra Bolt mount at both bottom corner of mold.)'}
        </div>
      </div>

      {/* Validation Date */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Validation Date</h4>
        <div style={{
          border: '1px solid #e5e7eb',
          borderRadius: '4px',
          padding: '10px',
          backgroundColor: '#f9fafb',
          minHeight: '40px'
        }}>
          {rcca.validationDate ? formatDate(rcca.validationDate) : 'Not specified'}
        </div>
      </div>

      {/* Validation Procedure Used */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Validation Procedure Used</h4>
        <div style={{
          border: '1px solid #e5e7eb',
          borderRadius: '4px',
          padding: '10px',
          backgroundColor: '#f9fafb',
          minHeight: '40px'
        }}>
          {rcca.validationProcedure || 'Not specified'}
        </div>
      </div>

      {/* Validation Results */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Validation Results</h4>
        <div style={{
          border: '1px solid #e5e7eb',
          borderRadius: '4px',
          padding: '10px',
          backgroundColor: '#f9fafb',
          minHeight: '40px'
        }}>
          {rcca.validationResults || 'Not specified'}
        </div>
      </div>

      {/* Validated by */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Validated by</h4>
        <div style={{
          border: '1px solid #e5e7eb',
          borderRadius: '4px',
          padding: '10px',
          backgroundColor: '#f9fafb',
          minHeight: '40px'
        }}>
          {rcca.validatedBy || 'Not specified'}
        </div>
      </div>

      {/* Comment */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Comment (Required discuss with PE of OEM recommendation)</h4>
        <div style={{
          border: '1px solid #e5e7eb',
          borderRadius: '4px',
          padding: '10px',
          backgroundColor: '#f9fafb',
          minHeight: '40px'
        }}>
          {rcca.validationComment || 'Required discuss with PE of OEM recommendation'}
        </div>
      </div>
    </div>
  </div>
</div>

{/* Standardize Similar Processes & Closure Section */}
<div style={{ marginBottom: '20px' }}>
  <div style={{
    backgroundColor: '#1A75CF',
    color: 'white',
    padding: '10px 15px',
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '10px'
  }}>
    STANDARDIZE SIMILAR PROCESSES & CLOSURE
  </div>
  
  <div style={{
    border: '1px solid #1A75CF',
    padding: '15px',
    backgroundColor: 'white'
  }}>
    <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
      {/* Grid layout for all sub-boxes */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
        {/* Similar Products/Processes */}
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Similar Products/ Processes</h4>
          <div style={{
            border: '1px solid #e5e7eb',
            borderRadius: '4px',
            padding: '10px',
            backgroundColor: '#f9fafb',
            minHeight: '40px'
          }}>
            {rcca.similarProducts || 'Not specified'}
          </div>
        </div>

        {/* Chances of Similar Failure Y/N */}
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Chances of Similar Failure Y/N</h4>
          <div style={{
            border: '1px solid #e5e7eb',
            borderRadius: '4px',
            padding: '10px',
            backgroundColor: '#f9fafb',
            minHeight: '40px'
          }}>
            {rcca.similarFailureChances || 'Not specified'}
          </div>
        </div>

        {/* FMEA Reviewed ON (Date) */}
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>FMEA Reviewed ON (Date)</h4>
          <div style={{
            border: '1px solid #e5e7eb',
            borderRadius: '4px',
            padding: '10px',
            backgroundColor: '#f9fafb',
            minHeight: '40px'
          }}>
            {rcca.fmeaReviewedDate ? formatDate(rcca.fmeaReviewedDate) : 'Not specified'}
          </div>
        </div>

        {/* Documents Updated Date */}
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Documents Updated Date</h4>
          <div style={{
            border: '1px solid #e5e7eb',
            borderRadius: '4px',
            padding: '10px',
            backgroundColor: '#f9fafb',
            minHeight: '40px'
          }}>
            {rcca.documentsUpdatedDate ? formatDate(rcca.documentsUpdatedDate) : 'Not specified'}
          </div>
        </div>

        {/* Verified By */}
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Verified By</h4>
          <div style={{
            border: '1px solid #e5e7eb',
            borderRadius: '4px',
            padding: '10px',
            backgroundColor: '#f9fafb',
            minHeight: '40px'
          }}>
            {rcca.standardizeVerifiedBy || 'Not specified'}
          </div>
        </div>

        {/* Validated By Date */}
        <div style={{ marginBottom: '15px' }}>
          <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Validated By Date</h4>
          <div style={{
            border: '1px solid #e5e7eb',
            borderRadius: '4px',
            padding: '10px',
            backgroundColor: '#f9fafb',
            minHeight: '40px'
          }}>
            {rcca.standardizeValidatedByDate ? formatDate(rcca.standardizeValidatedByDate) : 'Not specified'}
          </div>
        </div>
      </div>

      {/* Remarks - Full width */}
      <div style={{ marginBottom: '15px' }}>
        <h4 style={{ color: '#1A75CF', marginBottom: '8px', fontWeight: 'bold' }}>Remarks</h4>
        <div style={{
          border: '1px solid #e5e7eb',
          borderRadius: '4px',
          padding: '10px',
          backgroundColor: '#f9fafb',
          minHeight: '60px'
        }}>
          {rcca.standardizeRemarks || 'Not specified'}
        </div>
      </div>
    </div>
  </div>
</div>


        {/* Corrective Actions */}
      {rcca.correctiveActions && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{
            backgroundColor: '#1A75CF',
            color: 'white',
            padding: '10px 15px',
            fontSize: '16px',
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
            CORRECTIVE ACTIONS
          </div>
          
          <div style={{
            border: '1px solid #1A75CF',
            padding: '15px',
            backgroundColor: 'white'
          }}>
            <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
              {rcca.correctiveActions}
            </div>
          </div>
        </div>
      )}

      {/* Preventive Actions */}
      {rcca.preventiveActions && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{
            backgroundColor: '#1A75CF',
            color: 'white',
            padding: '10px 15px',
            fontSize: '16px',
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
            PREVENTIVE ACTIONS
          </div>
          
          <div style={{
            border: '1px solid #1A75CF',
            padding: '15px',
            backgroundColor: 'white'
          }}>
            <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
              {rcca.preventiveActions}
            </div>
          </div>
        </div>
      )}

      {/* Verification */}
      {rcca.verification && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{
            backgroundColor: '#1A75CF',
            color: 'white',
            padding: '10px 15px',
            fontSize: '16px',
            fontWeight: 'bold',
            marginBottom: '10px'
          }}>
            VERIFICATION
          </div>
          
          <div style={{
            border: '1px solid #1A75CF',
            padding: '15px',
            backgroundColor: 'white'
          }}>
            <div style={{ fontSize: '14px', lineHeight: '1.4' }}>
              {rcca.verification}
            </div>
          </div>
        </div>
      )}

      {/* Management Approvals */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{
          backgroundColor: '#1A75CF',
          color: 'white',
          padding: '10px 15px',
          fontSize: '16px',
          fontWeight: 'bold',
          marginBottom: '10px'
        }}>
          MANAGEMENT APPROVALS
        </div>
        
        <div style={{
          border: '1px solid #1A75CF',
          padding: '15px',
          backgroundColor: 'white'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
            <div>
              <strong>RCCA Champion :</strong> {getEmployeeName(rcca.managerQA)}
            </div>
            <div>
              <strong>Manager Quality Assurance:</strong> {getEmployeeName(rcca.headProduction)}
            </div>
            <div>
              <strong>Head of Production:</strong> {getEmployeeName(rcca.headQuality)}
            </div>
          </div>
        </div>
      </div>

      {/* Checklist Section */}
      {/* <div style={{ marginBottom: '20px' }}>
        <div style={{
          backgroundColor: '#1A75CF',
          color: 'white',
          padding: '10px 15px',
          fontSize: '16px',
          fontWeight: 'bold',
          marginBottom: '10px'
        }}>
          CLOSURE CHECKLIST
        </div>
        
        <div style={{
          border: '1px solid #1A75CF',
          padding: '15px',
          backgroundColor: 'white'
        }}>
          <div style={{ fontSize: '14px', lineHeight: '1.6' }}>
            <div style={{ marginBottom: '10px' }}>☐ Root cause analysis completed</div>
            <div style={{ marginBottom: '10px' }}>☐ Corrective actions implemented</div>
            <div style={{ marginBottom: '10px' }}>☐ Preventive actions implemented</div>
            <div style={{ marginBottom: '10px' }}>☐ Verification completed</div>
            <div style={{ marginBottom: '10px' }}>☐ Management approvals obtained</div>
            <div style={{ marginBottom: '10px' }}>☐ Documentation completed</div>
            <div style={{ marginBottom: '10px' }}>☐ Team notified of closure</div>
          </div>
        </div>
      </div> */}

      {/* Footer */}
      <div style={{
        marginTop: '30px',
        paddingTop: '20px',
        borderTop: '2px solid #1A75CF',
        textAlign: 'center',
        fontSize: '12px',
        color: '#666'
      }}>
        <div>RCCA Form - {formatDate(rcca.updatedAt || rcca.createdAt)}</div>
        <div>Generated by: {getEmployeeName(rcca.createdBy)}</div>
      </div>
      </div>
    </div>
  );
};

export default RCCADocumentView;
