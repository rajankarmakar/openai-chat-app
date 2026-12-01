import path from 'path';
import express from 'express';
import dotenv from 'dotenv';
import router from './routers';

dotenv.config();

const app = express();
app.use(express.json());
app.use(router);
app.use(express.static(path.join(import.meta.dir, '../client/dist')));

const port = process.env.PORT || 3000;

app.listen(port, () => {
    console.log(`Server is running on port http://localhost:${port}`);
});
