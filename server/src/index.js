import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import cors from 'koa-cors';
import dotenv from 'dotenv';
import errorHandler from './middleware/errorHandler.js';
import eventsRouter from './routes/events.js';
import progressesRouter from './routes/progresses.js';
import { query } from './db/index.js';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = new Koa();
const PORT = process.env.PORT || 3000;

app.use(errorHandler);
app.use(cors());
app.use(bodyParser({ jsonLimit: '10mb' }));

app.use(eventsRouter.routes());
app.use(eventsRouter.allowedMethods());
app.use(progressesRouter.routes());
app.use(progressesRouter.allowedMethods());

const initDB = async () => {
  try {
    const schema = readFileSync(join(__dirname, 'db/schema.sql'), 'utf-8');
    await query(schema);
    console.log('Database initialized');
  } catch (err) {
    console.error('Database init error:', err);
  }
};

initDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
