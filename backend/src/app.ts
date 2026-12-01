import express from 'express';
import { corsMiddleware } from './middleware/corsMiddleware.js';
import apiRoutes from './routes/apiRoutes.js';

const app = express();

app.use(corsMiddleware);
app.use(express.json({ limit: '32kb' }));
app.use('/api', apiRoutes);
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Route API introuvable.' });
});

export default app;
