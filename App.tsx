import React, { useState, useCallback } from 'react';
import { AppState, InfographicData } from './types';
import { generateInfographicData } from './services/geminiService';
import Header from './components/Header';
import StepIndicator from './components/StepIndicator';
import UploadStep from './components/UploadStep';
import AnalyzeStep from './components/AnalyzeStep';
import GenerateStep from './components/GenerateStep';
import { AlertTriangle } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.UPLOAD);
  const [inputText, setInputText] = useState<string>('');
  const [infographicData, setInfographicData] = useState<InfographicData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async (text: string) => {
    if (!text.trim()) {
      setError('Please enter some text from the earnings report.');
      return;
    }
    setInputText(text);
    setAppState(AppState.ANALYZING);
    setError(null);

    try {
      const data = await generateInfographicData(text);
      setInfographicData(data);
      setAppState(AppState.GENERATE);
    } catch (e: any) {
      console.error(e);
      let errorMessage = 'An unexpected error occurred.';
      if (e.message?.includes('API key')) {
        errorMessage = 'Could not connect to the AI service. Please check your API key in .env.local.';
      } else if (e.message) {
        errorMessage = `Analysis failed: ${e.message}`;
      }
      setError(errorMessage);
      setAppState(AppState.UPLOAD);
    }
  }, []);

  const handleReset = useCallback(() => {
    setAppState(AppState.UPLOAD);
    setInputText('');
    setInfographicData(null);
    setError(null);
  }, []);

  const renderContent = () => {
    switch (appState) {
      case AppState.UPLOAD:
        return <UploadStep onGenerate={handleGenerate} initialText={inputText} />;
      case AppState.ANALYZING:
        return <AnalyzeStep />;
      case AppState.GENERATE:
        return infographicData ? (
          <GenerateStep data={infographicData} onReset={handleReset} />
        ) : null;
      default:
        return <UploadStep onGenerate={handleGenerate} />;
    }
  };

  return (
    <div className="min-h-screen text-gray-900 dark:text-gray-100 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-5xl mx-auto">
        <Header />
        <main className="mt-8">
          <StepIndicator currentStep={appState} />

          {error && (
            <div
              className="mt-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 rounded-lg flex items-center"
              role="alert"
            >
              <AlertTriangle className="h-5 w-5 mr-3 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 bg-white dark:bg-gray-800/50 rounded-xl shadow-lg p-6 sm:p-8 transition-all duration-300">
            {renderContent()}
          </div>
        </main>

        <footer className="text-center mt-12 text-gray-400 dark:text-gray-500 text-xs">
          <p>
            The Earning HUB Content Studio · Powered by Gemini AI ·{' '}
            <span className="text-brand-secondary">@theearningshub</span>
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;
