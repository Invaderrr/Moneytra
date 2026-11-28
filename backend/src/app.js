import express from 'express';
import cors from 'cors';
import walletRoutes from './routes/walletRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';

const app = express();
const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

function isDevelopmentOrigin(origin) {
  if (process.env.NODE_ENV === 'production') return false;

  try {
    const url = new URL(origin);
    if (url.protocol !== 'http:') return false;
    const hostname = url.hostname;
    return hostname === 'localhost' ||
      hostname === '::1' ||
      /^127\./.test(hostname) ||
      /^10\./.test(hostname) ||
      /^192\.168\./.test(hostname) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(hostname);
  } catch {
    return false;
  }
}

function isSameOrigin(origin, req) {
  try {
    const parsedOrigin = new URL(origin);
    const host = req.get('host');
    const forwardedProtocol = req.get('x-forwarded-proto')?.split(',')[0].trim();
    const protocol = forwardedProtocol || req.protocol;
    return Boolean(host) &&
      parsedOrigin.host.toLowerCase() === host.toLowerCase() &&
      parsedOrigin.protocol === `${protocol.replace(/:$/, '')}:`;
  } catch {
    return false;
  }
}

app.use(cors((req, callback) => {
  const origin = req.get('origin');
  if (!origin || allowedOrigins.includes(origin) || isDevelopmentOrigin(origin) || isSameOrigin(origin, req)) {
    return callback(null, { origin: origin || false });
  }
  return callback(new Error('Origin is not allowed by CORS.'));
}));
app.use(express.json({ limit: '100kb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', service: 'Moneytra API' }));
app.use('/api/wallets', walletRoutes);
app.use('/api/transactions', transactionRoutes);
app.use((_req, res) => res.status(404).json({ error: 'Endpoint tidak ditemukan.' }));
app.use((error, _req, res, _next) => {
  console.error('API request failed:', error.message);
  if (error.code === 'P0001' && error.message === 'Insufficient wallet balance.') {
    return res.status(409).json({ error: 'Saldo dompet tidak mencukupi.' });
  }
  if (error.code === 'P0001' && error.message === 'Wallet not found.') {
    return res.status(404).json({ error: 'Dompet tidak ditemukan.' });
  }
  res.status(500).json({ error: 'Terjadi kesalahan pada server. Silakan coba kembali.' });
});

export default app;
