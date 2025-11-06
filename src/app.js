import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import routes from './routes/index.js';
import { notFound, errorHandler } from './middlewares/error.middleware.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Crear __dirname manualmente (ESM)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));

app.use(express.static(path.join(__dirname, "public")));

app.get('/', (req, res) => {
  res.send(`
    <div style="font-family: Arial; text-align: center; padding-top: 50px;">
      <img src="/mayatech.png" width="150" alt="Logo" />
      <h1>API La Liga Nayarit</h1>
      <p>Bienvenido a la API oficial para gestión de ligas, equipos, jugadores y partidos.</p>
      <p>© 2024 MayaTech Technologies</p>
    </div>
  `);
});
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
