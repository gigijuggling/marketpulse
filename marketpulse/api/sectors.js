// api/sectors.js
// Fetches sector performance from Yahoo Finance ETFs
// Each ETF represents a S&P 500 sector

const SECTOR_ETFS = {
  'Technology':             'XLK',
  'Healthcare':             'XLV',
  'Financial':              'XLF',
  'Energy':                 'XLE',
  'Consumer Cyclical':      'XLY',
  'Consumer Defensive':     'XLP',
  'Industrials':            'XLI',
  'Communication Services': 'XLC',
  'Utilities':              'XLU',
  'Real Estate':            'XLRE',
  'Basic Materials':        'XLB',
};

async function fetchETF(ticker) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}?interval=1d&range=3mo`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const data = await res.json();
  const result = data?.chart?.result?.[0];
  if (!result) throw new Error(`No data for ${ticker}`);

  const closes = result.indicators.quote[0].close;
  const timestamps = result.timestamp;
  const n = closes.length;

  // Find valid (non-null) closes
  const last = closes[n - 1];

  // 1 week ago ~ 5 trading days
  const weekClose = closes[Math.max(0, n - 6)] || closes[0];
  // 1 month ago ~ 21 trading days
  const monthClose = closes[Math.max(0, n - 22)] || closes[0];
  // 3 months ago = first close
  const quarterClose = closes[0];

  const pct = (a, b) => b && a ? +((a - b) / b * 100).toFixed(2) : 0;

  return {
    ticker,
    week:    pct(last, weekClose),
    month:   pct(last, monthClose),
    quarter: pct(last, quarterClose),
    price:   last?.toFixed(2)
  };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Cache-Control', 's-maxage=900'); // cache 15 min

  try {
    const entries = Object.entries(SECTOR_ETFS);
    const results = await Promise.all(
      entries.map(async ([sector, etf]) => {
        try {
          const data = await fetchETF(etf);
          return { sector, ...data };
        } catch (e) {
          return { sector, ticker: etf, week: 0, month: 0, quarter: 0, price: null };
        }
      })
    );
    res.status(200).json({ ok: true, data: results, updated: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
}
