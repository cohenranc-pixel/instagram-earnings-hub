import React, { useState, useEffect, useCallback } from 'react';
import { EarningsEntry } from '../types';
import { fetchEarningsCalendar } from '../services/earningsCalendarService';
import { Calendar, Search, TrendingUp, Clock, ExternalLink, KeyRound, RefreshCw } from 'lucide-react';

interface EarningsCalendarProps {
  onSelectCompany?: (ticker: string, companyName: string) => void;
}

const EarningsCalendar: React.FC<EarningsCalendarProps> = ({ onSelectCompany }) => {
  const [entries, setEntries] = useState<EarningsEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [range, setRange] = useState<'today' | 'week'>('today');
  const [fmpApiKey, setFmpApiKey] = useState<string>(
    localStorage.getItem('fmp_api_key') ?? 'demo'
  );
  const [showApiInput, setShowApiInput] = useState(false);
  const [apiKeyDraft, setApiKeyDraft] = useState('');

  const getDateRange = (r: 'today' | 'week') => {
    const today = new Date();
    const from = today.toISOString().split('T')[0];
    if (r === 'today') return { from, to: from };
    const end = new Date(today);
    end.setDate(today.getDate() + 6);
    return { from, to: end.toISOString().split('T')[0] };
  };

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { from, to } = getDateRange(range);
      const data = await fetchEarningsCalendar(from, to, fmpApiKey);
      setEntries(data);
    } catch (e: any) {
      const rawMsg: string = e?.message ?? '';
      const isDemoKey = fmpApiKey === 'demo';
      const isKeyError =
        rawMsg.toLowerCase().includes('api key') ||
        rawMsg.toLowerCase().includes('invalid') ||
        rawMsg.toLowerCase().includes('unauthorized');

      setError(
        isDemoKey
          ? 'Demo key has limited usage. Add your free FMP API key for reliable access.'
          : isKeyError
          ? `FMP: ${rawMsg}`
          : 'Could not load earnings data. Please check your API key.'
      );
    } finally {
      setLoading(false);
    }
  }, [range, fmpApiKey, reloadTick]);

  useEffect(() => {
    load();
  }, [load]);

  const saveApiKey = () => {
    const key = apiKeyDraft.trim();
    if (!key) return;
    localStorage.setItem('fmp_api_key', key);
    setFmpApiKey(key);
    setShowApiInput(false);
    setApiKeyDraft('');
    // Force a reload even if the key value didn't change
    setReloadTick(t => t + 1);
  };

  const filtered = entries.filter(e =>
    e.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="p-5 bg-gray-50 dark:bg-gray-800/40 rounded-xl border border-gray-100 dark:border-gray-700">

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-brand-secondary" />
          <h3 className="font-bold text-gray-800 dark:text-white text-sm">Earnings Calendar</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setRange('today')}
            className={`text-xs px-3 py-1 rounded-full font-semibold transition-colors ${
              range === 'today'
                ? 'bg-brand-secondary text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500 hover:bg-gray-300'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => setRange('week')}
            className={`text-xs px-3 py-1 rounded-full font-semibold transition-colors ${
              range === 'week'
                ? 'bg-brand-secondary text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500 hover:bg-gray-300'
            }`}
          >
            This Week
          </button>
          <button
            onClick={load}
            disabled={loading}
            className="p-1.5 rounded-full text-gray-400 hover:text-brand-secondary transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
        <input
          type="text"
          placeholder="Search ticker or company..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-secondary"
        />
      </div>

      {/* Earnings List */}
      <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-5 w-5 border-2 border-brand-secondary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center py-4">
            <p className="text-xs text-red-500 mb-2">{error}</p>
            <button
              onClick={() => setShowApiInput(true)}
              className="text-xs text-brand-secondary underline"
            >
              Add free FMP API key →
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-xs text-gray-400 text-center py-6">
            {entries.length === 0 ? 'No earnings found for this period.' : 'No matches found.'}
          </p>
        ) : (
          filtered.slice(0, 40).map(entry => (
            <button
              key={`${entry.symbol}-${entry.date}`}
              onClick={() => onSelectCompany?.(entry.symbol, entry.name)}
              className="w-full flex items-center justify-between p-2.5 rounded-lg hover:bg-white dark:hover:bg-gray-700 transition-colors text-left group"
              title={`Click to pre-fill: ${entry.name}`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'rgba(var(--brand-secondary-rgb, 0,200,160),0.12)' }}
                >
                  <TrendingUp className="h-3.5 w-3.5 text-brand-secondary" />
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-800 dark:text-white group-hover:text-brand-secondary transition-colors">
                    {entry.symbol}
                  </p>
                  <p className="text-[10px] text-gray-400 truncate max-w-[120px]">{entry.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                {entry.date !== today && (
                  <span className="text-[10px] text-gray-400">{entry.date}</span>
                )}
                {entry.time && (
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-gray-400" />
                    <span className="text-[10px] text-gray-400">{entry.time}</span>
                  </div>
                )}
                {entry.epsEstimated && (
                  <div className="text-right">
                    <p className="text-[9px] text-gray-400 leading-none">EPS est.</p>
                    <p className="text-[11px] font-bold text-gray-600 dark:text-gray-300">
                      {entry.epsEstimated}
                    </p>
                  </div>
                )}
              </div>
            </button>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <p className="text-[10px] text-gray-400">
          Data:{' '}
          <a
            href="https://financialmodelingprep.com"
            target="_blank"
            rel="noreferrer"
            className="text-brand-secondary hover:underline"
          >
            FMP
          </a>
          {fmpApiKey === 'demo' && ' (demo)'}
        </p>
        <div className="flex items-center gap-3">
          <a
            href="https://earningswhispers.com/calendar"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-brand-secondary transition-colors"
          >
            EarningsWhispers <ExternalLink className="h-2.5 w-2.5" />
          </a>
          <button
            onClick={() => setShowApiInput(!showApiInput)}
            className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-brand-secondary transition-colors"
          >
            <KeyRound className="h-2.5 w-2.5" />
            {fmpApiKey === 'demo' ? 'Add key' : 'Change key'}
          </button>
        </div>
      </div>

      {/* API Key Input */}
      {showApiInput && (
        <div className="mt-2 flex gap-2">
          <input
            type="text"
            placeholder="Paste FMP API key (free at fmp.com)"
            value={apiKeyDraft}
            onChange={e => setApiKeyDraft(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && saveApiKey()}
            className="flex-1 text-xs px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 focus:outline-none focus:ring-1 focus:ring-brand-secondary"
          />
          <button
            onClick={saveApiKey}
            className="text-xs px-4 py-2 bg-brand-secondary text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
          >
            Save
          </button>
        </div>
      )}
    </div>
  );
};

export default EarningsCalendar;
