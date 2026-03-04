const express = require('express');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const jwt = require('jsonwebtoken');
const prisma = require('./db');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_key_123';

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

const upload = multer({ storage });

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

router.post('/upload', authenticateToken, upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const { mimetype, path: filePath, originalname } = req.file;
        let extractedText = '';

        if (mimetype === 'application/pdf') {
            const dataBuffer = fs.readFileSync(filePath);
            const data = await pdfParse(dataBuffer);
            extractedText = data.text;
        } else if (
            mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
            mimetype === 'application/msword'
        ) {
            const result = await mammoth.extractRawText({ path: filePath });
            extractedText = result.value;
        } else {
            fs.unlinkSync(filePath);
            return res.status(400).json({ error: 'Unsupported file format. Please upload PDF or DOCX.' });
        }

        // Initialize mock parsing of the extracted text into structured JSON.
        // In a real scenario, we'd send `extractedText` to an LLM like OpenAI or Gemini.
        const masterJson = {
            rawTextLength: extractedText.length,
            parsedAt: new Date().toISOString(),
            status: "structured",
            mockData: true,
            experience: [],
            skills: []
        };

        const resumeRecord = await prisma.resume.create({
            data: {
                userId: req.user.userId,
                originalName: originalname,
                masterJson: masterJson,
            }
        });

        // Cleanup local file after storing/parsing
        fs.unlinkSync(filePath);

        res.json({
            message: 'Resume parsed and master record created successfully',
            resumeId: resumeRecord.id,
            preview: extractedText.substring(0, 200) + '...'
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error during resume processing' });
    }
});

router.post('/tailor', authenticateToken, async (req, res) => {
    try {
        const { resumeId, jobId, targetJobDescription } = req.body;

        if (!resumeId || !targetJobDescription) {
            return res.status(400).json({ error: 'resumeId and targetJobDescription are required' });
        }

        const masterResume = await prisma.resume.findUnique({
            where: { id: resumeId }
        });

        if (!masterResume || masterResume.userId !== req.user.userId) {
            return res.status(404).json({ error: 'Master resume not found' });
        }

        // Import matching logic
        const { calculateMatchScore } = require('./matching');

        // Mock AI Tailoring Logistics:
        // Extract keywords, optimize ATS score, generate tailored bullet points
        const matchResult = calculateMatchScore(masterResume.masterJson, targetJobDescription);

        const tailoredJson = {
            ...masterResume.masterJson,
            tailoredFor: targetJobDescription.substring(0, 50),
            atsScore: matchResult.score,
            keywordsMatched: matchResult.matchingKeywords,
            missingKeywords: matchResult.missingKeywords,
            updatedBullets: [
                'Optimized system architecture increasing performance by 40%',
                'Led a team of 5 engineers to deliver microservices on time'
            ]
        };

        const resumeVersion = await prisma.resumeVersion.create({
            data: {
                resumeId: masterResume.id,
                jobId: jobId || null,
                tailoredJson,
                matchScore: tailoredJson.atsScore
            }
        });

        res.json({
            message: 'Tailored resume generated successfully',
            versionId: resumeVersion.id,
            atsScore: resumeVersion.matchScore,
            tailoredJson
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Internal server error during resume tailoring' });
    }
});

module.exports = router;
