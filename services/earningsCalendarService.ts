import { EarningsEntry } from '../types';

// Route through Vite's dev proxy (/fmp-proxy → https://financialmodelingprep.com)
// This avoids CORS issues and keeps the API key off the public network tab in production.
const FMP_BASE = '/fmp-proxy/stable';

const formatRevenue = (value: number): string => {
  if (!value) return '';
  if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
  if (value >= 1e9) return `$${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `$${(value / 1e6).toFixed(0)}M`;
  return `$${value.toLocaleString()}`;
};

const formatTime = (time?: string): string => {
  if (!time) return '';
  if (time === 'bmo') return 'Pre-mkt';
  if (time === 'amc') return 'After close';
  if (time === 'dmh') return 'During hrs';
  return time;
};

export const fetchEarningsCalendar = async (
  from: string,
  to: string,
  apiKey: string
): Promise<EarningsEntry[]> => {
  const url = `${FMP_BASE}/earnings-calendar?from=${from}&to=${to}&apikey=${apiKey}`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`FMP API error: ${response.status}`);
  }

  const data = await response.json();

  // FMP returns HTTP 200 even for errors — detect the error envelope
  if (data && typeof data === 'object' && !Array.isArray(data)) {
    const msg: string =
      data['Error Message'] ?? data['message'] ?? data['error'] ?? 'Unexpected response from FMP API';
    throw new Error(msg);
  }

  if (!Array.isArray(data)) {
    throw new Error('Unexpected response from earnings calendar API');
  }

  return data
    .map((item: any): EarningsEntry => ({
      symbol: item.symbol || '',
      name: item.name || item.symbol || '',
      date: item.date || '',
      eps: item.eps != null ? `$${Number(item.eps).toFixed(2)}` : undefined,
      epsEstimated: item.epsEstimated != null ? `$${Number(item.epsEstimated).toFixed(2)}` : undefined,
      revenue: item.revenue ? formatRevenue(item.revenue) : undefined,
      revenueEstimated: item.revenueEstimated ? formatRevenue(item.revenueEstimated) : undefined,
      time: formatTime(item.time),
    }))
    .filter(e => e.symbol && e.date);
};
