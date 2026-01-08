
import { jsPDF } from "jspdf";

export const generateForensicPDF = (title: string, content: string, id: string = "SENTINEL-REPORT") => {
  const doc = new jsPDF();
  const timestamp = new Date().toLocaleString();
  
  // Background Header
  doc.setFillColor(2, 6, 23); // Dark theme #020617
  doc.rect(0, 0, 210, 40, 'F');
  
  // Sentinel Branding
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("SENTINEL", 15, 20);
  doc.setTextColor(99, 102, 241); // Indigo-500
  doc.text("AI", 56, 20);
  
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184); // Slate-400
  doc.text("THREAT INTELLIGENCE LAB - FOR OFFICIAL USE ONLY", 15, 30);
  
  // Title
  doc.setTextColor(15, 23, 42); // Slate-900
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(title.toUpperCase(), 15, 55);
  
  // Metadata
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Report ID: ${id}`, 15, 65);
  doc.text(`Generated: ${timestamp}`, 15, 70);
  doc.text(`Status: HIGH_FIDELITY_AI_SCAN`, 15, 75);
  
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.line(15, 80, 195, 80);
  
  // Content
  doc.setTextColor(51, 65, 85); // Slate-700
  doc.setFontSize(10);
  
  const splitText = doc.splitTextToSize(content, 180);
  let y = 90;
  
  splitText.forEach((line: string) => {
    if (y > 280) {
      doc.addPage();
      y = 20;
    }
    
    if (line.startsWith('#')) {
      doc.setFont("helvetica", "bold");
      doc.setTextColor(79, 70, 229); // Indigo-600
      doc.text(line.replace(/#/g, '').trim(), 15, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.setTextColor(51, 65, 85);
    } else {
      doc.text(line, 15, y);
      y += 6;
    }
  });
  
  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: "center" });
    doc.text("CONFIDENTIAL | SENTINEL-AI PROTOCOL", 15, 290);
  }

  doc.save(`${id}_${Date.now()}.pdf`);
};
