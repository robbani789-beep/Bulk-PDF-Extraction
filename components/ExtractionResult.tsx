
import React, { useState, useEffect } from 'react';
import { Download, RefreshCw, FileText, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { ProfileData } from '../types';

interface ExtractionResultProps {
  data: ProfileData[];
  onDownload: (currentData: ProfileData[]) => void;
  onReset: () => void;
}

export const ExtractionResult: React.FC<ExtractionResultProps> = ({ data, onDownload, onReset }) => {
  const [editableData, setEditableData] = useState<ProfileData[]>(data);

  useEffect(() => {
    setEditableData(data);
  }, [data]);

  const handleChange = (index: number, field: keyof ProfileData, value: string) => {
    const newData = [...editableData];
    newData[index] = { ...newData[index], [field]: value };
    setEditableData(newData);
  };

  const handleDelete = (index: number) => {
    const newData = editableData.filter((_, i) => i !== index);
    setEditableData(newData);
  };

  return (
    <div className="w-full max-w-7xl mx-auto animate-fade-in">
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[80vh]">
        
        {/* Toolbar */}
        <div className="bg-slate-50 border-b border-slate-200 px-6 py-4 flex flex-wrap items-center justify-between gap-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">Batch Extraction Complete</h3>
              <p className="text-xs text-slate-500">{editableData.length} profiles ready for export</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={onReset}
              className="px-4 py-2 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Start Over
            </button>
            
            <button 
              onClick={() => onDownload(editableData)}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-all flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export All to Excel
            </button>
          </div>
        </div>

        {/* Table Area */}
        <div className="overflow-auto flex-grow p-4">
          <table className="w-full text-sm text-left text-slate-600 border-collapse">
            <thead className="text-xs text-slate-700 uppercase bg-slate-50 sticky top-0 z-10 shadow-sm">
              <tr>
                <th className="px-4 py-3 rounded-tl-lg">File Name</th>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name (Bangla)</th>
                <th className="px-4 py-3">Name (English)</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">LLB University</th>
                <th className="px-4 py-3 rounded-tr-lg w-10"></th>
              </tr>
            </thead>
            <tbody>
              {editableData.map((row, index) => (
                <tr key={index} className="bg-white border-b border-slate-100 hover:bg-slate-50 transition-colors group">
                  <td className="px-4 py-2 font-medium text-slate-800 max-w-[150px] truncate" title={row.sourceFileName}>
                    <div className="flex items-center gap-2">
                      <FileText className="w-3 h-3 text-indigo-400" />
                      {row.sourceFileName}
                    </div>
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="text" 
                      value={row.id} 
                      onChange={(e) => handleChange(index, 'id', e.target.value)}
                      className="w-full bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none px-1 py-1 transition-colors"
                    />
                  </td>
                  <td className="px-2 py-2 font-bengali">
                    <input 
                      type="text" 
                      value={row.nameBangla} 
                      onChange={(e) => handleChange(index, 'nameBangla', e.target.value)}
                      className="w-full bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none px-1 py-1 transition-colors font-bengali"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="text" 
                      value={row.nameEnglish} 
                      onChange={(e) => handleChange(index, 'nameEnglish', e.target.value)}
                      className="w-full bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none px-1 py-1 transition-colors"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="text" 
                      value={row.mobile} 
                      onChange={(e) => handleChange(index, 'mobile', e.target.value)}
                      className="w-full bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none px-1 py-1 transition-colors"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input 
                      type="text" 
                      value={row.llbUniversity} 
                      onChange={(e) => handleChange(index, 'llbUniversity', e.target.value)}
                      className="w-full bg-transparent border-b border-transparent focus:border-indigo-500 focus:outline-none px-1 py-1 transition-colors"
                      placeholder="-"
                    />
                  </td>
                  <td className="px-2 py-2 text-center">
                    <button 
                      onClick={() => handleDelete(index)}
                      className="p-1 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      title="Remove row"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {editableData.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-slate-400">
                    No data available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
