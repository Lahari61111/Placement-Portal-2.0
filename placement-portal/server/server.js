import contestRoutes from './routes/contests.js';
import 'dotenv/config';import express from 'express';import mongoose from 'mongoose';import cors from 'cors';import helmet from 'helmet';import rateLimit from 'express-rate-limit';import authRoutes from './routes/auth.js';import profileRoutes from './routes/profile.js';import jobsRoutes from './routes/jobs.js';import appRoutes from './routes/applications.js';import adminRoutes from './routes/admin.js';import {errorHandler} from './middleware/errorHandler.js';import {startCron} from './cron/syncAll.js';if(!process.env.JWT_SECRET||!process.env.MONGO_URI)throw Error('Set JWT_SECRET and MONGO_URI in server/.env');const app=express();app.use(helmet());const allowedOrigins=(process.env.CLIENT_URL||'http://localhost:5173')
  .split(',')
  .map(origin=>origin.trim())
  .filter(Boolean);
app.use(cors({
  origin:(origin,callback)=>{
    // Allow requests without an Origin header (health checks and server-to-server calls).
    // In development, allow changing local network addresses; production stays restricted
    // to the frontend origins configured in CLIENT_URL.
    if(!origin||process.env.NODE_ENV!=='production'||allowedOrigins.includes(origin)){
      return callback(null,true);
    }
    return callback(new Error('Origin not allowed by CORS'));
  }
}));app.use(express.json({limit:'100kb'}));app.use('/api',rateLimit({windowMs:15*60*1000,limit:300}));app.get('/api/health',(req,res)=>res.json({ok:true}));app.use('/api/auth',authRoutes);app.use('/api/profile',profileRoutes);app.use('/api/jobs',jobsRoutes);app.use('/api/applications',appRoutes);app.use('/api/admin',adminRoutes);app.use('/api/contests',contestRoutes);app.use((req,res)=>res.status(404).json({error:'Route not found'}));app.use(errorHandler);await mongoose.connect(process.env.MONGO_URI);app.listen(process.env.PORT||5000,()=>console.log('API listening on',process.env.PORT||5000));startCron();
