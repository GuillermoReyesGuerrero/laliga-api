import app from './src/app.js';
import 'dotenv/config';

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`✅ API escuchando en http://localhost:${PORT}`));
