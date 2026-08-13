import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// ─── API Gateway: forward /api/* → Flask backend ─────────────────────
// All frontend API calls go through this proxy to Flask (port 8000).
// Flask talks directly to X's GraphQL API using cookie authentication.
app.use('/api', async (req, res) => {
  try {
    const flaskUrl = `http://localhost:8000${req.path}`;
    const response = await axios({
      method: req.method.toLowerCase(),
      url: flaskUrl,
      headers: { 'Content-Type': 'application/json', ...req.headers },
      data: req.body,
      params: req.query,
      timeout: 30000,
    });
    res.json(response.data);
  } catch (error) {
    console.error(`Proxy error (${req.method} ${req.path}):`, error.message);
    const status = error.response?.status || 500;
    const data = error.response?.data ?? { error: error.message };
    res.status(status).json(data);
  }
});

app.listen(PORT, () => {
  console.log(`API Server running on http://localhost:${PORT}`);
  console.log('Proxying /api/* → Flask (http://localhost:8000)');
});
