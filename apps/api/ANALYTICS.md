# API Analytics Implementation

This API now includes Vercel Web Analytics compatible endpoints and request tracking middleware.

## Features

### 1. Request Tracking Middleware
All API requests are automatically tracked with the following metrics:
- HTTP method
- Request path
- Response status code
- Request duration (ms)
- Timestamp
- User agent
- IP address

### 2. Vercel Insights Compatible Endpoints

The following endpoints are available at `/_vercel/insights/`:

#### POST `/_vercel/insights/view`
Track page views or API endpoint usage.

**Request body:**
```json
{
  "url": "/api/endpoint",
  "referrer": "https://example.com"
}
```

#### POST `/_vercel/insights/event`
Track custom events.

**Request body:**
```json
{
  "name": "custom_event_name",
  "data": {
    "key": "value"
  }
}
```

#### GET `/_vercel/insights/stats`
Retrieve analytics statistics.

## Usage

The analytics middleware is automatically applied to all routes. To view analytics logs, check your application logs.

### Example Analytics Log Entry
```json
{
  "method": "GET",
  "path": "/api/jobs",
  "statusCode": 200,
  "duration": 45,
  "timestamp": "2026-03-04T12:00:00.000Z",
  "userAgent": "Mozilla/5.0...",
  "ip": "192.168.1.1"
}
```

## Integration with Frontend

If you have a frontend application using `@vercel/analytics`, it will automatically send tracking data to the `/_vercel/insights/view` endpoint.

## Production Considerations

In a production environment, you should:
1. Store analytics data in a database (e.g., PostgreSQL, MongoDB)
2. Implement rate limiting on analytics endpoints
3. Add authentication for the stats endpoint
4. Consider using a dedicated analytics service (e.g., Vercel Analytics, Google Analytics)

## Environment Variables

No additional environment variables are required, but you can customize behavior with:
- `NODE_ENV`: Set to 'test' to suppress analytics logging
