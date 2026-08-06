import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { handleFestivalsQuery } from './src/data/festivalService';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Fetch API handler
app.get('/api/festivals', async (req, res) => {
  try {
    const data = await handleFestivalsQuery(req.query);
    res.json(data);
  } catch (error: any) {
    console.error('Express API Handler error:', error);
    res.status(500).json({ success: false, message: 'Server error', items: [] });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
