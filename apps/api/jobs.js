const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('./db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_123';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Forbidden' });
        req.user = user;
        next();
    });
};

router.get('/', authenticateToken, async (req, res) => {
    try {
        const { minSalary, maxSalary, workType, limit = 50 } = req.query;

        // Build Prisma where clause
        const whereClause = {};

        // Example handling (using mock JSON querying if applicable, or just returning mock jobs if DB schema needs migrations)
        // For production, Prisma's Full-Text Search or JSON attributes are better.

        const jobs = await prisma.job.findMany({
            where: whereClause,
            take: Number(limit),
            orderBy: { createdAt: 'desc' }
        });

        res.json({ jobs });
    } catch (error) {
        console.error("Error fetching jobs:", error);
        res.status(500).json({ error: 'Internal server error while fetching jobs' });
    }
});

router.post('/scrape', authenticateToken, async (req, res) => {
    try {
        const { url } = req.body;

        if (!url) {
            return res.status(400).json({ error: 'URL is required' });
        }

        // Mock scraping logic
        // In production, use Puppeteer, Playwright, or specialized APIs to extract data
        const mockScrapedData = {
            title: 'Senior Software Engineer',
            company: 'Tech Innovators Inc.',
            url,
            description: 'We are looking for a Senior Software Engineer with strong background in Node.js, React, and scalable microservices architecture.',
            requirements: {
                skills: ['Node.js', 'React', 'TypeScript', 'PostgreSQL', 'Docker'],
                yearsOfExperience: 5,
                location: 'Remote',
                salaryEstimate: '$140k - $160k'
            }
        };

        const newJob = await prisma.job.create({
            data: mockScrapedData
        });

        res.json({
            message: 'Job successfully scraped and parsed',
            job: newJob
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error during job scrape' });
    }
});

router.post('/apply', authenticateToken, async (req, res) => {
    try {
        const { jobId, resumeVersionId, mode } = req.body; // modes: 'Assisted', 'API', 'Outreach'

        // Mock apply logic
        const application = await prisma.application.create({
            data: {
                userId: req.user.userId,
                jobId,
                resumeVersionId,
                status: 'Applied',
                appliedAt: new Date()
            }
        });

        res.json({
            message: `Successfully applied using mode: ${mode}`,
            application
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error during job application' });
    }
});

module.exports = router;
