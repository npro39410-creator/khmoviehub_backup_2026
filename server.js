const express = require('express');
const session = require('express-session');
const MemoryStore = require('memorystore')(session);
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const crypto = require('crypto');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const IS_PROD = process.env.NODE_ENV === 'production';

// ---------- FAIL FAST ON MISSING SECRETS ----------
const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
    console.error('FATAL: SESSION_SECRET must be set and >= 32 chars');
    process.exit(1);
}
const DASHBOARD_PASSWORD = (process.env.DASHBOARD_PASSWORD || '').trim();
if (!DASHBOARD_PASSWORD || DASHBOARD_PASSWORD.length < 12) {
    console.error('FATAL: DASHBOARD_PASSWORD must be set and >= 12 chars');
    process.exit(1);
}

// ---------- TRUST RENDER PROXY (for secure cookies + rate limit IP) ----------
app.set('trust proxy', 1);

// ---------- SECURITY HEADERS ----------
app.use(helmet({
    contentSecurityPolicy: false, // your frontend uses inline <script>; set this properly later
}));

// ---------- CORS — EXPLICIT ALLOWLIST, NO '*' ----------
const ALLOWED_ORIGINS = [
    'http://localhost:5000',
    'http://localhost:3000',
    'https://khmoviehub.site',
    'https://www.khmoviehub.site',
    'https://khmoviehub-site-backend.onrender.com',
    'https://streamwave-kh.web.app',
    'https://streamwave-kh.firebaseapp.com',
];
app.use(cors({
    origin: function (origin, cb) {
        // allow same-origin / curl (no Origin header)
        if (!origin) return cb(null, true);
        if (ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
        return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
    optionsSuccessStatus: 200,
}));

// ---------- BODY PARSERS — WITH LIMITS ----------
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

// ---------- SESSION ----------
app.use(session({
    store: new MemoryStore({ checkPeriod: 24 * 60 * 60 * 1000 }),
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: IS_PROD,
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
        sameSite: 'strict',
    },
    name: 'khmoviehub_session',
}));

// ---------- RATE LIMITERS ----------
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,                // 5 login attempts per 15 min per IP
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many login attempts. Try again later.' },
});
const configLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
});
const globalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api/', globalLimiter);

// ---------- STATIC FRONTEND ----------
const possiblePaths = [
    path.join(__dirname, 'frontend'),
    path.join(__dirname, '../frontend'),
    path.join(__dirname, 'public'),
    path.join(__dirname, '../public'),
];
let frontendPath = null;
for (const p of possiblePaths) {
    if (fs.existsSync(p) && fs.statSync(p).isDirectory()) { frontendPath = p; break; }
}
if (frontendPath) {
    app.use(express.static(frontendPath, {
        setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
        },
    }));
}

// ---------- ROUTES ----------
app.get('/', (req, res) => {
    res.json({ name: 'KhMovieHub API', status: 'running' });
});

// Firebase config — public but rate-limited
app.get('/api/config/firebase', configLimiter, (req, res) => {
    const config = {
        apiKey: process.env.FIREBASE_API_KEY,
        authDomain: process.env.FIREBASE_AUTH_DOMAIN,
        databaseURL: process.env.FIREBASE_DATABASE_URL,
        projectId: process.env.FIREBASE_PROJECT_ID,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
        messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.FIREBASE_APP_ID,
        measurementId: process.env.FIREBASE_MEASUREMENT_ID,
    };
    const missing = Object.keys(config).filter((k) => !config[k]);
    if (missing.length) console.warn('Missing Firebase config:', missing.join(', '));
    res.json({ success: true, config });
});

// LOGIN — timing-safe + rate-limited
app.post('/api/auth/login', loginLimiter, (req, res) => {
    const provided = (req.body && req.body.password) || '';

    // Constant-time compare (pad both to equal length)
    const a = Buffer.from(provided);
    const b = Buffer.from(DASHBOARD_PASSWORD);
    const len = Math.max(a.length, b.length);
    const aPad = Buffer.concat([a, Buffer.alloc(len - a.length)]);
    const bPad = Buffer.concat([b, Buffer.alloc(len - b.length)]);
    const match = a.length === b.length && crypto.timingSafeEqual(aPad, bPad);

    if (!match) {
        // Small random delay to blunt timing/brute-force
        return setTimeout(() => res.status(401).json({ success: false, message: 'Invalid password' }), 150 + Math.random() * 250);
    }

    req.session.regenerate((err) => {
        if (err) return res.status(500).json({ success: false, message: 'Session error' });
        req.session.isAuthenticated = true;
        req.session.user = { role: 'admin' };
        req.session.save((err2) => {
            if (err2) return res.status(500).json({ success: false, message: 'Session error' });
            res.json({ success: true, message: 'Authentication successful', user: { role: 'admin' } });
        });
    });
});

// CHECK AUTH
app.get('/api/auth/check', (req, res) => {
    if (req.session && req.session.isAuthenticated === true) {
        return res.json({ authenticated: true, user: req.session.user || { role: 'admin' } });
    }
    res.json({ authenticated: false });
});

// LOGOUT
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(500).json({ success: false, message: 'Logout failed' });
        res.clearCookie('khmoviehub_session');
        res.json({ success: true, message: 'Logged out successfully' });
    });
});

// HEALTH — trimmed
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---------- ADMIN GATE FOR DASHBOARD ----------
const requireAuth = (req, res, next) => {
    if (req.session && req.session.isAuthenticated) return next();
    return res.status(401).json({ success: false, message: 'Unauthorized' });
};

// ---------- CATCH-ALL ----------
app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
        return res.status(404).json({ success: false, message: 'API endpoint not found' });
    }

    // Gate the admin dashboard
    if (req.path.includes('dashboard-7x9k2p')) {
        if (!req.session || !req.session.isAuthenticated) {
            return res.status(401).send('Unauthorized');
        }
    }

    if (frontendPath) {
        const dashboardPath = path.join(frontendPath, 'dashboard-7x9k2p.html');
        if (fs.existsSync(dashboardPath) && req.path === '/dashboard-7x9k2p.html') {
            return res.sendFile(dashboardPath);
        }
        const indexPath = path.join(frontendPath, 'index.html');
        if (fs.existsSync(indexPath)) return res.sendFile(indexPath);
    }

    res.status(404).json({ success: false, message: 'Page not found' });
});

// ---------- ERROR HANDLER ----------
app.use((err, req, res, next) => {
    if (err.message === 'Not allowed by CORS') {
        return res.status(403).json({ success: false, message: 'CORS blocked' });
    }
    console.error('Server error:', err);
    res.status(500).json({ success: false, message: 'Internal server error' });
});

// ---------- START ----------
app.listen(PORT, '0.0.0.0', () => {
    console.log('═══════════════════════════════════════════════');
    console.log(`🚀 KhMovieHub API on :${PORT} (${IS_PROD ? 'prod' : 'dev'})`);
    console.log(`🔑 Dashboard password: ${DASHBOARD_PASSWORD ? 'set' : 'MISSING'}`);
    console.log(`🔥 Firebase: ${process.env.FIREBASE_API_KEY ? 'set' : 'MISSING'}`);
    console.log('═══════════════════════════════════════════════');
});