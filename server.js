const express = require('express');
const session = require('express-session');
const bcrypt = require('bcrypt');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const { body, validationResult } = require('express-validator');
const crypto = require('crypto');
const uuid = require('uuid');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// HIPAA Compliance: Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());

// HIPAA Compliance: Secure session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'change-this-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    httpOnly: true,
    maxAge: parseInt(process.env.SESSION_MAX_AGE) || 1800000, // 30 minutes
    sameSite: process.env.NODE_ENV === 'production' ? 'lax' : 'strict'
  },
  name: 'sessionId', // Hide default session cookie name
  proxy: process.env.NODE_ENV === 'production' // Trust Railway proxy
}));

// HIPAA Compliance: Rate limiting to prevent brute force attacks
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'Too many login attempts, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// In-memory stores (USE DATABASE IN PRODUCTION!)
const users = new Map();
const sessions = new Map();
const auditLog = [];
const patientTokens = new Map();

// HIPAA Compliance: Audit logging
function logAuditEvent(userId, action, details, ipAddress) {
  const event = {
    timestamp: new Date().toISOString(),
    userId,
    action,
    details,
    ipAddress,
    id: uuid.v4()
  };
  auditLog.push(event);
  console.log('[AUDIT]', JSON.stringify(event));
}

// HIPAA Compliance: Password validation
function validatePassword(password) {
  const minLength = parseInt(process.env.PASSWORD_MIN_LENGTH) || 12;
  if (password.length < minLength) {
    return { valid: false, message: `Password must be at least ${minLength} characters` };
  }

  if (process.env.REQUIRE_COMPLEX_PASSWORD === 'true') {
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (!hasUpper || !hasLower || !hasNumber || !hasSpecial) {
      return {
        valid: false,
        message: 'Password must contain uppercase, lowercase, number, and special character'
      };
    }
  }

  return { valid: true };
}

// Authentication middleware
function requireAuth(req, res, next) {
  console.log('[AUTH] Session check:', {
    hasSession: !!req.session,
    hasUserId: !!req.session?.userId,
    lastActivity: req.session?.lastActivity,
    sessionId: req.sessionID
  });

  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  // HIPAA Compliance: Check session timeout
  const lastActivity = req.session.lastActivity;
  const sessionTimeout = parseInt(process.env.SESSION_TIMEOUT) || 1800000;

  // Only check timeout if lastActivity was previously set
  if (lastActivity && Date.now() - lastActivity > sessionTimeout) {
    console.log('[AUTH] Session timeout:', { lastActivity, now: Date.now(), diff: Date.now() - lastActivity, timeout: sessionTimeout });
    req.session.destroy();
    return res.status(401).json({ error: 'Session expired' });
  }

  req.session.lastActivity = Date.now();
  next();
}

// Admin authentication middleware
function requireAdmin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  if (req.session.role !== 'admin') {
    logAuditEvent(req.session.userId, 'UNAUTHORIZED_ACCESS_ATTEMPT', {
      endpoint: req.path,
      requiredRole: 'admin',
      userRole: req.session.role
    }, req.ip);
    return res.status(403).json({ error: 'Admin access required' });
  }

  // Check session timeout
  const lastActivity = req.session.lastActivity;
  const sessionTimeout = parseInt(process.env.SESSION_TIMEOUT) || 1800000;

  // Only check timeout if lastActivity was previously set
  if (lastActivity && Date.now() - lastActivity > sessionTimeout) {
    req.session.destroy();
    return res.status(401).json({ error: 'Session expired' });
  }

  req.session.lastActivity = Date.now();
  next();
}

// HIPAA Compliance: Generate secure patient token
function generatePatientToken() {
  return crypto.randomBytes(16).toString('hex');
}

// Initialize demo users (REMOVE IN PRODUCTION - use proper user management)
const demoPassword = 'DemoPassword123!';
const adminPassword = 'AdminPassword123!';

bcrypt.hash(demoPassword, 12).then(hash => {
  users.set('demo@example.com', {
    id: uuid.v4(),
    username: 'demo@example.com',
    password: hash,
    name: 'Dr. Demo User',
    npi: '1234567890',
    role: 'provider',
    createdAt: new Date().toISOString()
  });
  console.log('Demo user created: demo@example.com / DemoPassword123!');
});

bcrypt.hash(adminPassword, 12).then(hash => {
  users.set('admin@example.com', {
    id: uuid.v4(),
    username: 'admin@example.com',
    password: hash,
    name: 'System Administrator',
    npi: '0000000000',
    role: 'admin',
    createdAt: new Date().toISOString()
  });
  console.log('Admin user created: admin@example.com / AdminPassword123!');
});

// Routes

// Registration endpoint
app.post('/api/register', [
  body('username').isEmail().normalizeEmail(),
  body('password').isLength({ min: 12 }),
  body('name').trim().notEmpty(),
  body('npi').trim().notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { username, password, name, npi } = req.body;

  // Validate password complexity
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    return res.status(400).json({ error: passwordValidation.message });
  }

  if (users.has(username)) {
    return res.status(400).json({ error: 'User already exists' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 12);
    const userId = uuid.v4();

    users.set(username, {
      id: userId,
      username,
      password: hashedPassword,
      name,
      npi,
      role: 'provider', // Default role for new registrations
      createdAt: new Date().toISOString()
    });

    logAuditEvent(userId, 'USER_REGISTERED', { username, name }, req.ip);

    res.json({ message: 'Registration successful' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login endpoint
app.post('/api/login', loginLimiter, [
  body('username').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { username, password } = req.body;
  const user = users.get(username);

  if (!user) {
    logAuditEvent('UNKNOWN', 'LOGIN_FAILED', { username, reason: 'User not found' }, req.ip);
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  try {
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      logAuditEvent(user.id, 'LOGIN_FAILED', { username, reason: 'Invalid password' }, req.ip);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    req.session.userId = user.id;
    req.session.username = user.username;
    req.session.name = user.name;
    req.session.npi = user.npi;
    req.session.role = user.role || 'provider';
    req.session.lastActivity = Date.now();

    logAuditEvent(user.id, 'LOGIN_SUCCESS', { username, role: user.role }, req.ip);

    res.json({
      message: 'Login successful',
      user: {
        name: user.name,
        username: user.username,
        npi: user.npi,
        role: user.role || 'provider'
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Logout endpoint
app.post('/api/logout', requireAuth, (req, res) => {
  const userId = req.session.userId;
  logAuditEvent(userId, 'LOGOUT', {}, req.ip);

  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ message: 'Logout successful' });
  });
});

// Check session endpoint
app.get('/api/session', requireAuth, (req, res) => {
  res.json({
    authenticated: true,
    user: {
      name: req.session.name,
      username: req.session.username,
      npi: req.session.npi,
      role: req.session.role || 'provider'
    }
  });
});

// Generate patient token
app.post('/api/patient-token', requireAuth, (req, res) => {
  try {
    const token = generatePatientToken();
    const expiresAt = Date.now() + (24 * 60 * 60 * 1000); // 24 hours

    patientTokens.set(token, {
      createdBy: req.session.userId,
      createdAt: new Date().toISOString(),
      expiresAt,
      used: false
    });

    logAuditEvent(req.session.userId, 'TOKEN_GENERATED', { token }, req.ip);

    res.json({ token, expiresAt });
  } catch (error) {
    console.error('Token generation error:', error);
    logAuditEvent(req.session.userId, 'TOKEN_GENERATION_FAILED', { error: error.message }, req.ip);
    res.status(500).json({ error: 'Failed to generate token. Please try again.' });
  }
});

// Validate patient token
app.post('/api/validate-token', requireAuth, (req, res) => {
  const { token } = req.body;

  if (!token) {
    return res.status(400).json({ error: 'Token required' });
  }

  const tokenData = patientTokens.get(token);

  if (!tokenData) {
    logAuditEvent(req.session.userId, 'TOKEN_VALIDATION_FAILED', { token, reason: 'Not found' }, req.ip);
    return res.status(404).json({ error: 'Invalid token' });
  }

  if (tokenData.expiresAt < Date.now()) {
    logAuditEvent(req.session.userId, 'TOKEN_VALIDATION_FAILED', { token, reason: 'Expired' }, req.ip);
    return res.status(400).json({ error: 'Token expired' });
  }

  if (tokenData.used) {
    logAuditEvent(req.session.userId, 'TOKEN_VALIDATION_FAILED', { token, reason: 'Already used' }, req.ip);
    return res.status(400).json({ error: 'Token already used' });
  }

  logAuditEvent(req.session.userId, 'TOKEN_VALIDATED', { token }, req.ip);

  res.json({ valid: true, tokenData });
});

// Save chart
app.post('/api/save-chart', requireAuth, [
  body('token').notEmpty(),
  body('chartData').isObject()
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { token, chartData } = req.body;

  const tokenData = patientTokens.get(token);

  if (!tokenData || tokenData.expiresAt < Date.now()) {
    return res.status(400).json({ error: 'Invalid or expired token' });
  }

  // Mark token as used
  tokenData.used = true;
  tokenData.chartData = chartData;
  tokenData.completedBy = req.session.userId;
  tokenData.completedAt = new Date().toISOString();

  logAuditEvent(
    req.session.userId,
    'CHART_SAVED',
    { token, hasData: true },
    req.ip
  );

  res.json({ message: 'Chart saved successfully' });
});

// Admin endpoints

// Get all charts (admin only)
app.get('/api/admin/charts', requireAdmin, (req, res) => {
  try {
    const charts = [];

    patientTokens.forEach((tokenData, token) => {
      if (tokenData.used && tokenData.chartData) {
        charts.push({
          token,
          createdAt: tokenData.createdAt,
          completedAt: tokenData.completedAt,
          createdBy: tokenData.createdBy,
          completedBy: tokenData.completedBy,
          patientName: tokenData.chartData.patientInfo?.name || 'Unknown',
          visitDate: tokenData.chartData.patientInfo?.visitDate,
          mrn: tokenData.chartData.patientInfo?.mrn
        });
      }
    });

    // Sort by completion date (newest first)
    charts.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    logAuditEvent(req.session.userId, 'ADMIN_VIEWED_CHARTS_LIST', { count: charts.length }, req.ip);

    res.json({ charts, total: charts.length });
  } catch (error) {
    console.error('Error fetching charts:', error);
    res.status(500).json({ error: 'Failed to fetch charts' });
  }
});

// Get specific chart details (admin only)
app.get('/api/admin/charts/:token', requireAdmin, (req, res) => {
  try {
    const { token } = req.params;
    const tokenData = patientTokens.get(token);

    if (!tokenData) {
      return res.status(404).json({ error: 'Chart not found' });
    }

    if (!tokenData.used || !tokenData.chartData) {
      return res.status(404).json({ error: 'Chart not completed' });
    }

    logAuditEvent(req.session.userId, 'ADMIN_VIEWED_CHART', { token }, req.ip);

    res.json({
      token,
      createdAt: tokenData.createdAt,
      completedAt: tokenData.completedAt,
      createdBy: tokenData.createdBy,
      completedBy: tokenData.completedBy,
      chartData: tokenData.chartData
    });
  } catch (error) {
    console.error('Error fetching chart:', error);
    res.status(500).json({ error: 'Failed to fetch chart' });
  }
});

// Get audit logs (admin only)
app.get('/api/admin/audit-logs', requireAdmin, (req, res) => {
  try {
    const { limit = 100, offset = 0, action, userId } = req.query;

    let logs = [...auditLog];

    // Filter by action if specified
    if (action) {
      logs = logs.filter(log => log.action === action);
    }

    // Filter by userId if specified
    if (userId) {
      logs = logs.filter(log => log.userId === userId);
    }

    // Sort by timestamp (newest first)
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    // Paginate
    const total = logs.length;
    const paginatedLogs = logs.slice(parseInt(offset), parseInt(offset) + parseInt(limit));

    logAuditEvent(req.session.userId, 'ADMIN_VIEWED_AUDIT_LOGS', {
      count: paginatedLogs.length,
      filters: { action, userId }
    }, req.ip);

    res.json({
      logs: paginatedLogs,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

// Get users list (admin only)
app.get('/api/admin/users', requireAdmin, (req, res) => {
  try {
    const usersList = [];

    users.forEach((user, username) => {
      usersList.push({
        id: user.id,
        username: user.username,
        name: user.name,
        npi: user.npi,
        role: user.role,
        createdAt: user.createdAt
      });
    });

    logAuditEvent(req.session.userId, 'ADMIN_VIEWED_USERS_LIST', { count: usersList.length }, req.ip);

    res.json({ users: usersList, total: usersList.length });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Create new user (admin only)
app.post('/api/admin/users', requireAdmin, [
  body('username').isEmail().normalizeEmail(),
  body('password').isLength({ min: 12 }),
  body('name').trim().notEmpty(),
  body('npi').trim().notEmpty(),
  body('role').isIn(['admin', 'provider'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { username, password, name, npi, role } = req.body;

  // Validate password complexity
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    return res.status(400).json({ error: passwordValidation.message });
  }

  if (users.has(username)) {
    return res.status(400).json({ error: 'User already exists' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 12);
    const userId = uuid.v4();

    users.set(username, {
      id: userId,
      username,
      password: hashedPassword,
      name,
      npi,
      role,
      createdAt: new Date().toISOString(),
      createdBy: req.session.userId
    });

    logAuditEvent(req.session.userId, 'ADMIN_CREATED_USER', {
      newUserId: userId,
      username,
      name,
      role
    }, req.ip);

    res.json({
      message: 'User created successfully',
      user: {
        id: userId,
        username,
        name,
        npi,
        role
      }
    });
  } catch (error) {
    console.error('User creation error:', error);
    res.status(500).json({ error: 'User creation failed' });
  }
});

// Get dashboard statistics (admin only)
app.get('/api/admin/statistics', requireAdmin, (req, res) => {
  try {
    const stats = {
      totalUsers: users.size,
      totalTokensGenerated: patientTokens.size,
      totalChartsCompleted: 0,
      totalAuditEvents: auditLog.length,
      recentActivity: []
    };

    // Count completed charts
    patientTokens.forEach(tokenData => {
      if (tokenData.used && tokenData.chartData) {
        stats.totalChartsCompleted++;
      }
    });

    // Get recent audit events (last 10)
    stats.recentActivity = auditLog
      .slice(-10)
      .reverse()
      .map(log => ({
        timestamp: log.timestamp,
        action: log.action,
        userId: log.userId
      }));

    logAuditEvent(req.session.userId, 'ADMIN_VIEWED_STATISTICS', {}, req.ip);

    res.json(stats);
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve admin page
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Serve main page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Medical Charting Application running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('HIPAA compliance features enabled');
  console.log('\nWARNING: This is a demo application. For production use:');
  console.log('1. Use a proper database instead of in-memory storage');
  console.log('2. Enable HTTPS/TLS');
  console.log('3. Implement proper user management');
  console.log('4. Add data encryption at rest');
  console.log('5. Implement comprehensive audit logging to persistent storage');
  console.log('6. Add backup and disaster recovery');
  console.log('7. Conduct security audit and penetration testing');
});
