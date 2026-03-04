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

router.post('/parse-email', authenticateToken, async (req, res) => {
    try {
        const { emailContent } = req.body;

        if (!emailContent) {
            return res.status(400).json({ error: 'emailContent is required' });
        }

        // Mock Email Classification & Parsing Logic
        // E.g., Use an LLM to detect if it's an interview invite
        const isInterview = emailContent.toLowerCase().includes('interview') || emailContent.toLowerCase().includes('schedule');

        if (!isInterview) {
            return res.json({ message: 'No interview detected in email content.' });
        }

        const mockExtractedData = {
            type: 'Interview Invite',
            date: new Date(Date.now() + 86400 * 1000 * 3), // +3 days
            recruiterContact: 'recruiter@techinnovators.com'
        };

        res.json({
            message: 'Interview classified successfully',
            extractedData: mockExtractedData
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error during email parsing' });
    }
});

router.post('/mock-interview', authenticateToken, async (req, res) => {
    try {
        const { jobId, answer } = req.body;

        if (!jobId) {
            return res.status(400).json({ error: 'jobId is required to provide context' });
        }

        // Mock AI Feedback Response
        let botResponse = "That's a good start, but try to use the STAR method to provide a more structured answer.";
        let score = 75;

        if (answer && answer.length > 50) {
            botResponse = "Excellent answer! You provided a clear situation, task, action, and result.";
            score = 92;
        }

        res.json({
            feedback: botResponse,
            score,
            nextQuestion: "Can you describe a time when you had to manage conflicting priorities?"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error during mock interview' });
    }
});

module.exports = router;
