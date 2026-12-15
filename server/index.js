import 'dotenv/config';
import { createApp } from './app.js';

const app = createApp();
const port = Number(process.env.API_PORT || 8787);
const host = process.env.HOST || '0.0.0.0';
app.listen(port, host, () => {
  console.log(`API and web app listening on http://${host}:${port}`);
});
