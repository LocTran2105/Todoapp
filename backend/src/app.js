import express from 'express';
import cors from 'cors';
import taskRoutes from './routes/tasks.js';

export function createApp() {
  const app = express();
  const origins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((url) => url.trim().replace(/\/$/, ''));

  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
  app.use('/api/tasks', taskRoutes);

  app.use((_req, res) => res.status(404).json({ message: 'Không tìm thấy đường dẫn' }));

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ message: status >= 500 ? 'Lỗi máy chủ' : 'Yêu cầu không hợp lệ' });
  });

  return app;
}
