const express = require('express');
const router = express.Router();

// Analytics middleware to track API requests
const analyticsMiddleware = (req, res, next) => {
    const startTime = Date.now();
    
    // Log the original end function
    const originalEnd = res.end;
    
    res.end = function(...args) {
        const duration = Date.now() - startTime;
        
        // Track analytics data
        const analyticsData = {
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            duration,
            timestamp: new Date().toISOString(),
            userAgent: req.get('user-agent'),
            ip: req.ip || req.connection.remoteAddress,
        };
        
        // Log analytics (in production, this could be sent to a service)
        if (process.env.NODE_ENV !== 'test') {
            console.log('[Analytics]', JSON.stringify(analyticsData));
        }
        
        // Call the original end function
        originalEnd.apply(res, args);
    };
    
    next();
};

// Vercel insights endpoints compatibility
// These endpoints handle analytics tracking similar to Vercel's Web Analytics
router.post('/view', express.json(), (req, res) => {
    // Handle page view tracking
    const { url, referrer } = req.body;
    
    console.log('[Analytics View]', {
        url,
        referrer,
        timestamp: new Date().toISOString(),
    });
    
    res.status(200).json({ success: true });
});

router.post('/event', express.json(), (req, res) => {
    // Handle custom event tracking
    const { name, data } = req.body;
    
    console.log('[Analytics Event]', {
        name,
        data,
        timestamp: new Date().toISOString(),
    });
    
    res.status(200).json({ success: true });
});

// Analytics dashboard endpoint
router.get('/stats', (req, res) => {
    // In a production environment, this would fetch analytics from a database
    res.status(200).json({
        message: 'Analytics stats endpoint',
        note: 'Connect this to your analytics database or service',
    });
});

module.exports = { router, analyticsMiddleware };
