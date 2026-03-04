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
const { router: analyticsRouter, analyticsMiddleware } = require('./analytics');

app.use(cors());
app.use(express.json());

// Enable analytics tracking middleware
app.use(analyticsMiddleware);

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/interviews', interviewsRoutes);

// Vercel insights compatible routes
app.use('/_vercel/insights', analyticsRouter);

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'AI Job Search SaaS API' });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
