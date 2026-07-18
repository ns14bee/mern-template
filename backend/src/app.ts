import express from 'express';
import healthRoutes from './routes/health.routes';

const app = express();

app.get('/', (_req, res) => {
  res.send('MERN template API');
});

app.use('/api/health', healthRoutes);

export default app;
