require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const authRouter = require('./routes/authroutes');
const postRouter= require('./routes/postroutes')

const app = express();

app.use(cors());
app.use(helmet());
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const DB_URL = 'mongodb://127.0.0.1:27017/app';

mongoose.connect(DB_URL)
  .then(() => {
    console.log('✅ MongoDB connected');

   
    app.use('/api/auth', authRouter);
    app.use('/api/posts', postRouter);

  
    app.get('/', (req, res) => {
      res.json({ message: 'Hello from server' });
    });

    
    const PORT = process.env.PORT || 8000;
    app.listen(PORT, () => {
      console.log(`🚀 Server is listening on port ${PORT}`);
    });

  })
  .catch(err => {
    console.error('❌ DB connection error:', err);
  });
  