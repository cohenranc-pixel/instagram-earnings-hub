import React from 'react';

const AnalyzeStep: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 min-h-[300px]">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-brand-secondary"></div>
      <h2 className="mt-6 text-2xl font-bold text-gray-800 dark:text-white">Analyzing Report...</h2>
      <p className="mt-2 text-gray-600 dark:text-gray-400">
        Our AI is extracting key metrics and insights. This may take a moment.
      </p>
    </div>
  );
};

export default AnalyzeStep;