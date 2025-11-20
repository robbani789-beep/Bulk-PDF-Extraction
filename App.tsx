import React, { useState } from 'react';
import { FileUpload } from './components/FileUpload';
import { ExtractionResult } from './components/ExtractionResult';
import { extractTextFromPdf } from './services/geminiService';
import { downloadExcel } from './utils/excelUtils';
import { AppStatus, ProfileData, BatchItem } from './types';
import { ScanLine, FileSpreadsheet, Languages, Sparkles, Loader2, CheckCircle, XCircle } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [batchItems, setBatchItems] = useState<BatchItem[]>([]);
  
  // Derived state for progress
  const processedCount = batchItems.filter(item => item.status === 'SUCCESS' || item.status === 'ERROR').length;
  const successCount = batchItems.filter(item => item.status === 'SUCCESS').length;
  const totalCount = batchItems.length;
  
  const handleFilesSelect = async (files: File[]) => {
    setStatus(AppStatus.PROCESSING);
    
    // Initialize batch items
    const newItems: BatchItem[] = files.map(file => ({
      file,
      status: 'PENDING'
    }));
    setBatchItems(newItems);

    // Process sequentially
    for (let i = 0; i < newItems.length; i++) {
      // Rate Limiting Strategy: 
      // The Free Tier limit is ~15 Requests Per Minute (1 request every 4 seconds).
      // AI Processing takes roughly 2-3 seconds.
      // We add a 2-second delay here. Total time per file = ~4-5 seconds.
      // This keeps us naturally under the limit without triggering constant 429 errors.
      if (i > 0) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }

      // Update status to processing
      setBatchItems(prev => prev.map((item, idx) => 
        idx === i ? { ...item, status: 'PROCESSING' } : item
      ));

      try {
        const extractedData = await extractTextFromPdf(newItems[i].file);
        
        // Add source filename for context in the table
        extractedData.sourceFileName = newItems[i].file.name;

        setBatchItems(prev => prev.map((item, idx) => 
          idx === i ? { ...item, status: 'SUCCESS', data: extractedData } : item
        ));
      } catch (error: any) {
        console.error(`Error processing ${newItems[i].file.name}:`, error);
        setBatchItems(prev => prev.map((item, idx) => 
          idx === i ? { ...item, status: 'ERROR', error: error.message || "Extraction failed" } : item
        ));
      }
    }

    setStatus(AppStatus.SUCCESS);
  };

  const handleDownload = (currentData: ProfileData[]) => {
    if (currentData.length > 0) {
      downloadExcel(currentData, `Batch_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
    }
  };

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setBatchItems([]);
  };

  const getSuccessData = (): ProfileData[] => {
    return batchItems
      .filter(item => item.status === 'SUCCESS' && item.data)
      .map(item => item.data as ProfileData);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <ScanLine className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
              BanglaExtract AI
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm font-medium text-slate-600">
             {status !== AppStatus.IDLE && (
               <div className="flex items-center gap-2 bg-slate-100 px-3 py-1 rounded-full">
                 <span className="text-slate-500">Progress:</span>
                 <span className="font-bold text-indigo-600">{processedCount}/{totalCount}</span>
               </div>
             )}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 w-full">
        
        {status === AppStatus.IDLE && (
          <div className="w-full max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-4">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
                Bulk Profile Extraction <br/>
                <span className="text-indigo-600">Made Simple</span>
              </h1>
              <p className="text-lg text-slate-600 max-w-xl mx-auto">
                Upload multiple CVs or profile PDFs at once. AI will extract key details from all of them into a single Excel sheet.
              </p>
            </div>

            <div className="bg-white p-2 rounded-3xl shadow-xl shadow-indigo-100 border border-slate-100">
              <FileUpload onFilesSelect={handleFilesSelect} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-8 text-center">
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-3 text-indigo-600">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900">Bulk Processing</h3>
                <p className="text-sm text-slate-500 mt-1">Process dozens of PDFs in one go.</p>
              </div>
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3 text-purple-600">
                  <Languages className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900">Smart Extraction</h3>
                <p className="text-sm text-slate-500 mt-1">Accurately pulls Name, Mobile, ID & University.</p>
              </div>
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3 text-emerald-600">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900">Single Export</h3>
                <p className="text-sm text-slate-500 mt-1">Download all extracted profiles in one Excel file.</p>
              </div>
            </div>
          </div>
        )}

        {status === AppStatus.PROCESSING && (
          <div className="w-full max-w-2xl space-y-6">
            <div className="text-center space-y-2">
              <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto" />
              <h2 className="text-2xl font-bold text-slate-800">Processing Documents...</h2>
              <p className="text-slate-500">Please wait while AI analyzes your files.</p>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden max-h-[60vh] overflow-y-auto">
              <div className="divide-y divide-slate-100">
                {batchItems.map((item, idx) => (
                  <div key={idx} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-xs font-bold text-slate-500">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="font-medium text-slate-700 truncate max-w-[200px] sm:max-w-xs">{item.file.name}</p>
                        <p className="text-xs text-slate-400">{(item.file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.status === 'PENDING' && <span className="text-xs font-medium text-slate-400 bg-slate-50 px-2 py-1 rounded">Pending</span>}
                      {item.status === 'PROCESSING' && <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded animate-pulse">Analyzing...</span>}
                      {item.status === 'SUCCESS' && (
                        <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                          <CheckCircle className="w-3 h-3" /> Done
                        </span>
                      )}
                      {item.status === 'ERROR' && (
                        <span className="flex items-center gap-1 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded" title={item.error}>
                          <XCircle className="w-3 h-3" /> Failed
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {status === AppStatus.SUCCESS && (
          <ExtractionResult 
            data={getSuccessData()} 
            onDownload={handleDownload}
            onReset={handleReset}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} BanglaExtract AI. Powered by Google Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;