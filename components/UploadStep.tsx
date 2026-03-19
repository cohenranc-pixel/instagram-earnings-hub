import React, { useState } from 'react';
import { Zap } from 'lucide-react';
import FileDropzone from './FileDropzone';
import EarningsCalendar from './EarningsCalendar';

interface UploadStepProps {
  onGenerate: (text: string) => void;
  initialText?: string;
}

const UploadStep: React.FC<UploadStepProps> = ({ onGenerate, initialText = '' }) => {
  const [text, setText] = useState(initialText);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTextExtracted = (extractedText: string) => {
    setText(extractedText);
    setError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !isLoadingFile) {
      setError('Please upload a file or paste text to continue.');
      return;
    }
    setError(null);
    onGenerate(text);
  };

  const charCount = text.length;
  const isButtonDisabled = !text.trim() || isLoadingFile;

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start">

      {/* ── Left: Upload Form ── */}
      <form onSubmit={handleSubmit} className="flex-1 space-y-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">
            1. Provide Report Content
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Upload the company's earnings PDF or press release, or paste the text directly.
          </p>
        </div>

        <FileDropzone
          onTextExtracted={handleTextExtracted}
          setLoading={setIsLoadingFile}
          setError={setError}
        />

        <div className="relative flex items-center">
          <div className="flex-grow border-t border-gray-300 dark:border-gray-600" />
          <span className="flex-shrink mx-4 text-gray-400 dark:text-gray-500 text-sm">OR</span>
          <div className="flex-grow border-t border-gray-300 dark:border-gray-600" />
        </div>

        <div>
          <label
            htmlFor="report-text"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Paste Text
          </label>
          <div className="mt-1 relative">
            <textarea
              id="report-text"
              rows={8}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-brand-secondary focus:border-brand-secondary shadow-sm text-sm"
              placeholder="Paste the earnings report text here..."
              value={text}
              onChange={e => {
                setText(e.target.value);
                if (error) setError(null);
              }}
            />
            <div className="absolute bottom-2 right-3 text-xs text-gray-400 dark:text-gray-500">
              {charCount.toLocaleString()} chars
            </div>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        <div className="text-center">
          <button
            type="submit"
            disabled={isButtonDisabled}
            className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-bold rounded-md shadow-sm text-white bg-brand-secondary hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-secondary disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            <Zap className="w-5 h-5 mr-2 -ml-1" />
            {isLoadingFile ? 'Processing File...' : 'Analyze & Generate'}
          </button>
        </div>
      </form>

      {/* ── Right: Earnings Calendar ── */}
      <div className="w-full lg:w-80 flex-shrink-0">
        <div className="mb-3">
          <h2 className="text-sm font-bold text-gray-800 dark:text-white">
            2. Today's Earnings
          </h2>
          <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
            Check which companies reported today to find your next post.
          </p>
        </div>
        <EarningsCalendar />
      </div>

    </div>
  );
};

export default UploadStep;
