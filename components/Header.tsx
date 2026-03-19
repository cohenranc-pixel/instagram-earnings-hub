import React from 'react';
import { TrendingUp } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="text-center mb-6">
      <div className="inline-flex items-center gap-3">
        <div
          className="h-10 w-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #0A1628 0%, #0d2241 100%)', border: '1.5px solid rgba(0,200,160,0.3)' }}
        >
          <TrendingUp className="h-6 w-6" style={{ color: '#00C8A0' }} />
        </div>
        <div className="text-left">
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-none">
            The Earning HUB
          </h1>
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 tracking-widest uppercase">
            Content Studio
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
        Upload an earnings report → get a ready-to-post 5-slide carousel + Instagram caption in seconds.
      </p>
    </header>
  );
};

export default Header;
