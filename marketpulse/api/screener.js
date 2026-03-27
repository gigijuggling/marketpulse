// api/screener.js
// Fetches stock data from Yahoo Finance for S&P 500 stocks by sector

const SECTOR_TICKERS = {
  'Technology':             ['AAPL','MSFT','NVDA','AVGO','ORCL','CRM','AMD','INTC','ADBE','NOW','QCOM','TXN','MU','AMAT','LRCX'],
  'Healthcare':             ['LLY','UNH','JNJ','ABT','MRK','TMO','DHR','ISRG','SYK','VRTX','MDT','BMY','AMGN','GILD','ZBH'],
  'Financial':              ['BRK-B','JPM','V','MA','BAC','WFC','GS','MS','AXP','BLK','C','SCHW','COF','PGR','CB'],
  'Energy':                 ['XOM','CVX','COP','EOG','SLB','MPC','PSX','VLO','OXY','DVN','FANG','HAL','BKR','KMI','HES'],
  'Consumer Cyclical':      ['AMZN','TSLA','HD','MCD','NKE','SBUX','GM','F','LOW','TJX','BKNG','MAR','EBAY','CMG','YUM'],
  'Consumer Defensive':     ['WMT','PG','KO','PEP','COST','PM','MO','CL','GIS','KHC','STZ','SYY','HSY','TSN','ADM'],
  'Industrials':            ['RTX','HON','UPS','CAT','DE','BA','LMT','GE','EMR','MMM','FDX','NSC','CSX','PWR','CTAS'],
  'Communication Services': ['META','GOOGL','NFLX','DIS','T','VZ','CMCSA','TMUS','SNAP','PINS','TTD','PARA','WBD','EA','RBLX'],
  'Utilities':              ['NEE','SO','DUK','SRE','AEP','EXC','D','PCG','AWK','WEC','ETR','CMS','AES','NRG','VST'],
  'Real Estate':            ['AMT','PLD','CCI','EQIX','SPG','PSA','O','WELL','DLR','EQR','AVB','VTR','ARE','BXP','IRM'],
  'Basic Materials':        ['LIN','APD','SHW','FCX','NEM','DOW','LYB','ECL','PPG','ALB','CE','IFF','MOS','CF','RPM'],
};

const SECTOR_MAP = {};
Object.entries(SECTOR_TICKERS).forEach(([sector, tickers]) => {
  tickers.forEach(t => { SECTOR_MAP[t] = sector; });
});

async function fetchStocks(tickers) {
  const symbols = tickers.join(',');
  const url = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${symbols}&fields=symbol,shortName,regularMarketPrice,regularMarketChangePercent,regularMarketVolume,marketCap,trailingPE`;
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0' }
  });
  const data = await res.json();
  return data?.quoteResponse?.result || [];
}

function formatMktCap(v) {
  if (!v) return '-';
  if (v >= 1e12) return (v / 1e12).toFixed(1) + 'T';
  if (v >= 1e9)  return (v / 1e9).toFixed(1)  + 'B';
  if (v >= 1e6)  return (v / 1e6).toFixed(1)  + 'M';
  return v.toString();
}

function formatVol(v) {
  if (!v) return '-';
  if (v >= 1e6) return (v / 1e6).toFixed(1) + 'M';
  if (v >= 1e3) return (v / 1e3).toFixed(0) + 'K';
  return v.toString();
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Cache-Control', 's-maxage=900');

  const { sector, minChange, maxPE } = req.query;

  try {
    // Pick tickers based on sector
    let tickers = [];
    if (sector && SECTOR_TICKERS[sector]) {
      tickers = SECTOR_TICKERS[sector];
    } else {
      // all sectors
      tickers = Object.values(SECTOR_TICKERS).flat();
    }

    const raw = await fetchStocks(tickers);

    let stocks = raw
      .filter(q => q.regularMarketVolume >= 200000 && q.marketCap >= 2e9)
      .map(q => ({
        ticker:      q.symbol,
        company:     q.shortName || q.symbol,
        sector:      SECTOR_MAP[q.symbol] || sector || 'Other',
        price:       q.regularMarketPrice?.toFixed(2) || '-',
        change:      +(q.regularMarketChangePercent?.toFixed(2) || 0),
        volume:      formatVol(q.regularMarketVolume),
        market_cap:  formatMktCap(q.marketCap),
        pe:          q.trailingPE ? q.trailingPE.toFixed(1) : '-',
      }));

    // Apply optional filters
    if (minChange) stocks = stocks.filter(s => s.change >= parseFloat(minChange));
    if (maxPE)     stocks = stocks.filter(s => s.pe !== '-' && parseFloat(s.pe) <= parseFloat(maxPE));

    // Sort by change desc
    stocks.sort((a, b) => b.change - a.change);

    res.status(200).json({ ok: true, count: stocks.length, data: stocks, updated: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
}
