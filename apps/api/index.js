const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

const authRoutes = require('./auth');
const profileRoutes = require('./profile');
const resumeRoutes = require('./resume');
const jobsRoutes = require('./jobs');
const interviewsRoutes = require('./interviews');

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

app.use(helmet());
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200, // limit each IP to 200 requests per windowMs
    message: { error: 'Too many requests from this IP' }
});
app.use('/api/', apiLimiter);

app.use(cors({ origin: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000' }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/interviews', interviewsRoutes);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'AI Job Search SaaS API' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
