# Linkly - Premium URL Shortener & Real-Time Analytics Platform

Linkly is a production-ready, full-stack URL shortener and link management system built using the MERN stack (MongoDB, Express.js, React.js, Node.js) with Tailwind CSS. It features custom URL aliasing, dynamic QR Code generation, temporary link expiration, bulk upload via CSV files, public statistics logs, and responsive, interactive analytics dashboards.

---

## 1. Project Overview
Linkly is designed as a modern SaaS dashboard allowing content creators, digital marketers, and developers to clean up long URLs, track user engagement down to the operating system and browser type, and manage link distributions seamlessly.

---

## 2. Features
- **JWT Authentication & Security**: Secure cookie-based and header-based JWT authentication, password hashing using `bcryptjs`, and protected API routes.
- **Custom Link Customization**: Auto-generate unique short codes or request custom semantic aliases. Prevent duplicate alias collisions automatically.
- **Dynamic QR Code Generation**: Download and distribute custom color-coded QR codes instantly for every shortened URL.
- **Link Expiration (Sunsetting)**: Set optional calendar dates to stop redirect paths once marketing campaigns conclude.
- **Granular Visitor Analytics**: Collect timestamps, IP addresses, browser types, operating systems, and device categories (desktop, mobile, tablet) for redirect events.
- **Bulk Mapping CSV Import**: Upload CSV spreadsheets containing bulk target URLs and aliases for high-volume mapping.
- **Public Traffic Reports**: Share public statistical pages (`/stats/:shortCode`) displaying creation history and click trends without compromising private user credentials.
- **Premium Glassmorphic UI**: Sleek, fully responsive design using Slate-950 dark accents, micro-animations, and interactive Recharts graphs.

---

## 3. System Architecture Diagram

```mermaid
graph TD
  User["Client Browser"] -- "HTTP Requests / UI Views" --> Frontend["Vite + React SPA (Tailwind CSS)"]
  
  subgraph Frontend Components
    Router["React Router v6"]
    AuthCtx["Auth Context"]
    Charts["Recharts UI"]
  end
  
  Frontend -- "Proxied REST API Requests" --> ExpressApp["Node/Express Backend Server"]
  
  subgraph Backend Modules
    RateLimiter["Rate Limiting Middleware"]
    AuthM["Auth Protector (JWT)"]
    Validator["express-validator"]
    Controllers["MERN Controllers (CRUD & Redirects)"]
    UAParser["ua-parser-js (Analytics Engine)"]
  end
  
  ExpressApp -- "Queries & Inserts" --> MongoDB[("MongoDB Database Server")]
  
  subgraph Database Schemas
    UserColl[("Users Collection")]
    UrlColl[("Urls Collection")]
    VisitColl[("Visits Collection")]
  end
  
  MongoDB --- UserColl
  MongoDB --- UrlColl
  MongoDB --- VisitColl
```

---

## 4. Database Design

### User Model
- `name` (String, required): User's profile name.
- `email` (String, required, unique): Standard email address matching regex checks.
- `password` (String, required, select: false): Hashed password.
- `createdAt` (Date): User signup timestamp.

### URL Model
- `userId` (ObjectId, ref: 'User', required): Creator owner relationship key.
- `originalUrl` (String, required): Destination target web link.
- `shortCode` (String, required, unique): Core key identifier.
- `customAlias` (String, unique, sparse): User-defined alias path.
- `clickCount` (Number, default: 0): Overall click counter.
- `qrCodeUrl` (String): base64 PNG data URI generated on URL save.
- `expiryDate` (Date, optional): Expiration sunset timer.
- `createdAt` (Date): Automatic timestamps.
- `updatedAt` (Date): Automatic timestamps.

### Visit Model
- `urlId` (ObjectId, ref: 'Url', required): Associated shortened URL.
- `timestamp` (Date, default: Date.now): Time of the click redirect.
- `ipAddress` (String): Resolved IPv4/IPv6 client address.
- `browser` (String): User's browser signature (e.g. Chrome, Firefox).
- `device` (String): Client device category (desktop, mobile, tablet).
- `os` (String): Client operating system (e.g. Windows, iOS, macOS).

---

## 5. API Documentation

### Authentication API
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `POST` | `/api/auth/register` | Public | Sign up a new user and retrieve authorization token |
| `POST` | `/api/auth/login` | Public | Login existing user and set session token cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Private | Verify current user session details |

### URL Management API
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `POST` | `/api/url/create` | Private | Generate shortened link with optional alias and expiry |
| `GET` | `/api/url/all` | Private | List authenticated user's URLs with search, pagination, and sorting |
| `GET` | `/api/url/:id` | Private | Fetch details for a specific URL |
| `PUT` | `/api/url/:id` | Private | Modify target URL, alias, or expiry date |
| `DELETE` | `/api/url/:id` | Private | Remove shortened URL and purge related visitor logs |
| `POST` | `/api/url/bulk` | Private | Upload CSV file to bulk-shorten lists of URLs |

### Redirection & Public Reports API
| Method | Endpoint | Access | Description |
|:---|:---|:---|:---|
| `GET` | `/:shortCode` | Public | Resolve redirect target, log user-agent analytics, and route visitor |
| `GET` | `/api/stats/:shortCode` | Public | Fetch click counts, creation records, and last visited timestamps |
| `GET` | `/api/analytics/:urlId` | Private | Fetch browser, OS, and device distribution datasets for charts |

---

## 6. Environment Variables

### Backend Configuration (`backend/.env`)
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/urlshortener
JWT_SECRET=super_secret_key_1234_url_shortener
JWT_EXPIRES_IN=7d
JWT_COOKIE_EXPIRE=7
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend Configuration (`frontend/.env`)
Note: Vite proxies API requests `/api` to the backend locally using `vite.config.js`.

---

## 7. Setup Instructions

### Prerequisites
- Node.js installed locally.
- MongoDB server running locally or MongoDB Atlas connection string.

### Backend Setup
1. Open your terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your `.env` file variables (copy from `.env.example`).
4. Start the Express server:
   ```bash
   # Production mode
   npm start
   
   # Development hot-reload mode
   npm run dev
   ```

### Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Access the web dashboard at `http://localhost:3000`.

---

## 8. Deployment Guide
- **Database**: Host on MongoDB Atlas cloud clusters.
- **Backend Node.js Service**: Deploy to hosting platforms (e.g. Render, Railway, or Heroku) and configure environment variables in dashboard settings.
- **Frontend SPA**: Host static builds (Vite build) on CDNs like Vercel, Netlify, or AWS Amplify. Ensure backend CORS configuration incorporates the production frontend URL origin.

---

## 9. System Assumptions & Logic Rules
1. **Redirection Capture**: Redirection triggers asynchronously capture browser, operating system, and device identifiers from the user agent header. Empty values default to `Unknown` or `desktop`.
2. **Duplicate Aliases**: If a custom alias matches an existing `shortCode` or `customAlias`, the API rejects the request to prevent routing collisions.
3. **UTC Sunset Times**: Link expirations use client-submitted UTC dates. Once the current timestamp exceeds the expiry date, redirection routes serve standard 410 Expired documents instead.
4. **Proxy Routing**: Development servers use Vite proxies to forward `/api` and direct shortcodes (`/:shortCode`) to Node.js backend ports smoothly.

---

## 10. Sample MongoDB Documents

### Users Collection Document
```json
{
  "_id": { "$oid": "64811a2f64e29b139cc70e30" },
  "name": "Jane Developer",
  "email": "jane@example.com",
  "password": "$2a$10$hashedstringvalueforpasswordsecurity",
  "createdAt": { "$date": "2026-06-03T10:00:00Z" }
}
```

### Urls Collection Document
```json
{
  "_id": { "$oid": "64811a3b64e29b139cc70e34" },
  "userId": { "$oid": "64811a2f64e29b139cc70e30" },
  "originalUrl": "https://www.github.com/myusername/my-portfolio-details",
  "shortCode": "myportfolio",
  "customAlias": "myportfolio",
  "clickCount": 42,
  "qrCodeUrl": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAM...",
  "expiryDate": { "$date": "2026-12-31T23:59:59.000Z" },
  "createdAt": { "$date": "2026-06-03T10:05:00.000Z" },
  "updatedAt": { "$date": "2026-06-03T10:05:00.000Z" }
}
```

### Visits Collection Document
```json
{
  "_id": { "$oid": "64811a6264e29b139cc70e3a" },
  "urlId": { "$oid": "64811a3b64e29b139cc70e34" },
  "timestamp": { "$date": "2026-06-03T10:12:00.000Z" },
  "ipAddress": "127.0.0.1",
  "browser": "Chrome",
  "device": "desktop",
  "os": "Windows"
}
```

---

## 11. Future Enhancements
- **Dynamic GeoIP Maps**: Integrate MaxMind or GeoIP APIs to track visitor locations down to city and country levels on a visual SVG map.
- **A/B URL Split Testing**: Distribute a single short link across multiple target URLs using predefined weighted ratios to run optimization tests.
- **Browser Push Click Notifications**: Provide real-time webhooks or browser notifications whenever specific critical short links receive click traffic.

## 12. Explanation Video
 - **Youtube Link**: https://youtu.be/_1JoKMj63Fg?si=AH4Z3YR7026dNUtv

## 13. Deployment Links
 - **Frontend Link**: https://url-ecru.vercel.app
 - **Backend Link**: https://url-gxdd.onrender.com
   
This project is a part of a hackathon run by https://katomaran.com
