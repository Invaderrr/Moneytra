import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

dotenv.config({ path: fileURLToPath(new URL('../.env', import.meta.url)) });

const { default: app } = await import('./src/app.js');

const port = Number(process.env.PORT || 3001);

app.listen(port, () => {
  console.log(`Moneytra API listening on port ${port}`);
});
