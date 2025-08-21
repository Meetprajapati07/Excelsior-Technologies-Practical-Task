import express from 'express';
import { connectDB } from './config/db.js';
import usersRouter from './routes/user.js';
import dotenv from 'dotenv';
import path from 'path';    
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());
app.use(morgan('dev'));
app.use(cors({origin: 'true', credentials: true}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // Limit each IP to 100 requests per windowMs

}));

const uploadsPath = path.join(process.cwd(), 'src', 'uploads');
  app.use('/uploads', express.static(uploadsPath));

  app.use('/api/users', usersRouter);

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use((err, req, res, next) => {
    console.error(err.message);
    if (err.message?.includes('Only JPEG, PNG, and GIF are allowed'))  {
      return res.status(400).json({ error: err.message });
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'File too large. Maximum size is 5MB.' }); 
      res.status(500).json({ error: 'Internal Server Error' }); 
    }
  });


await connectDB(process.env.MONGODB_URI);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
