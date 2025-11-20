import React from 'react';

export const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4">
      <div className="relative w-16 h-16">
        <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-200 rounded-full animate-pulse"></div>
        <div className="absolute top-0 left-0 w-full h-full border-t-4 border-indigo-600 rounded-full animate-spin"></div>
      </div>
      <p className="text-indigo-700 font-medium animate-pulse">AI is processing your document...</p>
      <p className="text-xs text-slate-500">This may take a few seconds depending on file size.</p>
    </div>
  );
};
