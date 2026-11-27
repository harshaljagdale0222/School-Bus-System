import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const INR = (val) =>
  '₹' + Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 });

export function exportToPDF(title, columns, rows, summary = '') {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
  doc.setFontSize(16);
  doc.setTextColor('#0f294a');
  doc.text(title, 40, 40);
  doc.setFontSize(10);
  doc.setTextColor('#666');
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 40, 58);
  if (summary) {
    doc.text(summary, 40, 72);
  }
  autoTable(doc, {
    startY: summary ? 86 : 72,
    head: [columns.map((c) => c.label || c)],
    body: rows.map((row) =>
      columns.map((c) => {
        const key = c.key || c;
        return row[key] ?? '';
      })
    ),
    styles: { fontSize: 8, cellPadding: 4 },
    headStyles: { fillColor: '#0f294a', textColor: '#fff', fontStyle: 'bold' },
    alternateRowStyles: { fillColor: '#f3f5f9' },
  });
  doc.save(`${title.replace(/\s+/g, '_')}_${Date.now()}.pdf`);
}

export function exportToExcel(filename, rows, sheetName = 'Sheet1') {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}_${Date.now()}.xlsx`);
}

export { INR };
