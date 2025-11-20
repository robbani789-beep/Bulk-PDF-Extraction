
import * as XLSX from 'xlsx';
import { ProfileData } from '../types';

export const downloadExcel = (dataList: ProfileData[], filename: string) => {
  // Map data to readable headers
  const rows = dataList.map(data => ({
    "Source File": data.sourceFileName || "",
    "ID": data.id,
    "Name (Bangla)": data.nameBangla,
    "Name (English)": data.nameEnglish,
    "Mobile": data.mobile,
    "LLB University": data.llbUniversity
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  
  // Adjust column widths
  worksheet['!cols'] = [
    { wch: 20 }, // Source File
    { wch: 15 }, // ID
    { wch: 30 }, // Name Bangla
    { wch: 30 }, // Name English
    { wch: 20 }, // Mobile
    { wch: 40 }, // LLB University
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Extracted Profiles");

  XLSX.writeFile(workbook, filename);
};
