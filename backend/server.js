import 'dotenv/config';
import { createServer } from './src/server/index.js';

const PORT = process.env.PORT || 3000;

createServer().listen(PORT, () => console.log('Server jalan di port', PORT));
