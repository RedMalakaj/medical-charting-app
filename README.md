# Medical Charting Application - HIPAA Compliant

A secure, web-based medical charting application with speech-to-text capabilities and multilingual support (English/Spanish).

## Features

### Core Functionality
- **SOAP Format Documentation**: Structured medical charting using the industry-standard SOAP (Subjective, Objective, Assessment, Plan) format
- **Speech-to-Text**: Convert voice input to text in real-time for hands-free documentation
- **Multilingual Support**: Create documentation in English, Spanish, or both languages
- **Patient Token System**: HIPAA-compliant patient identification using secure, time-limited tokens

### HIPAA Compliance Features
- **Secure Authentication**: Username/password login with bcrypt password hashing
- **Session Management**: Secure sessions with automatic timeout (30 minutes)
- **Audit Logging**: Comprehensive logging of all user actions and data access
- **Security Headers**: Helmet.js implementation for enhanced security
- **Rate Limiting**: Protection against brute force attacks
- **Password Complexity**: Enforced strong password requirements
- **Encrypted Sessions**: HTTP-only, secure cookies with CSRF protection
- **Patient Privacy**: Token-based patient identification (no PHI in URLs)

## Prerequisites

- Node.js (v14 or higher)
- npm (v6 or higher)
- Modern web browser (Chrome, Edge, or Safari for speech recognition)

## Installation

1. Navigate to the application directory:
```bash
cd medical-charting-app
```

2. Install dependencies:
```bash
npm install
```

3. Create environment configuration:
```bash
cp .env.example .env
```

4. **IMPORTANT**: Edit the `.env` file and change the following values:
```env
SESSION_SECRET=your-unique-secret-key-at-least-32-characters-long
ENCRYPTION_KEY=your-64-character-hex-encryption-key
```

Generate secure values:
```bash
# For SESSION_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# For ENCRYPTION_KEY
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The application will be available at `http://localhost:3000`

## Default Credentials

For testing purposes, demo accounts are created automatically:

### Provider Account
- **Username**: demo@example.com
- **Password**: DemoPassword123!
- **Role**: Provider (can create charts)

### Admin Account
- **Username**: admin@example.com
- **Password**: AdminPassword123!
- **Role**: Administrator (can view all records and audit logs)

**IMPORTANT**: Remove or change these credentials in production!

## Deployment for Demo

Want to host this for potential users? We've made it easy!

### Quick Deploy Options

1. **Railway (Easiest - 5 minutes)** - See [QUICK_DEPLOY.md](QUICK_DEPLOY.md)
2. **Heroku ($7/month)** - See [QUICK_DEPLOY.md](QUICK_DEPLOY.md)
3. **DigitalOcean ($6/month)** - See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)
4. **AWS EC2** - See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md)

### One-Line Deploy (DigitalOcean)

```bash
curl -o deploy.sh https://raw.githubusercontent.com/YOUR_USERNAME/medical-charting-app/main/deploy.sh
chmod +x deploy.sh
sudo ./deploy.sh
```

📚 **Full Documentation:**
- [Complete Deployment Guide](DEPLOYMENT_GUIDE.md) - Detailed step-by-step instructions
- [Quick Deploy Reference](QUICK_DEPLOY.md) - Fast deployment options
- [Pre-Deployment Checklist](PRE_DEPLOYMENT_CHECKLIST.md) - Ensure you're ready

## Usage Guide

### 1. Login
- Navigate to `http://localhost:3000`
- Enter your username (email) and password
- Click "Login"

### 2. Generate Patient Token
- Click "Generate Patient Token" on the dashboard
- Share the token securely with the patient
- Tokens are valid for 24 hours

### 3. Create New Chart
- Click "New Chart"
- Enter and validate the patient token
- Complete the SOAP form sections:
  - **Patient Information**: Name, DOB, MRN, Visit Date
  - **Subjective**: Chief complaint, HPI, ROS, medical history
  - **Objective**: Vital signs, physical examination
  - **Assessment**: Diagnoses and clinical assessment
  - **Plan**: Treatment, diagnostics, follow-up, prescriptions

### 4. Speech-to-Text
- Click the microphone button (🎤) next to any text field
- Speak clearly into your microphone
- Click the button again to stop recording
- The text will be automatically inserted into the field

### 5. Language Selection
- Choose documentation language:
  - **English**: All documentation in English
  - **Spanish**: All documentation in Spanish
  - **Both**: Dual-language documentation

### 6. Preview and Save
- Click "Preview" to review the complete chart
- Click "Print" to print the documentation
- Click "Save Chart" to securely store the record

## Admin Panel

### Accessing the Admin Dashboard

1. Login with an admin account (admin@example.com / AdminPassword123!)
2. You will be automatically redirected to `/admin`
3. Or navigate directly to `http://localhost:3000/admin`

### Admin Features

#### Dashboard Overview
- View system statistics:
  - Total users
  - Charts completed
  - Tokens generated
  - Audit events
- Monitor recent activity

#### Patient Charts
- View all completed patient charts
- Search by patient name, MRN, or token
- Click "View Details" to see full SOAP documentation
- Print individual charts for review

#### User Management
- View all registered users
- **Create new users** with email, password, name, NPI, and role
- See user roles (Admin/Provider)
- Filter by name or email
- View user creation dates and NPI numbers
- Automatic password validation and security enforcement

#### Audit Logs
- Comprehensive audit trail of all system activity
- Filter by action type (login, chart creation, etc.)
- Search by user ID
- Paginated view for easy navigation
- HIPAA-compliant logging of all data access

### Admin Security

- Role-based access control (RBAC)
- All admin actions are logged in the audit trail
- Unauthorized access attempts are logged
- Session timeout applies to admin users
- Admin accounts cannot generate patient tokens (provider-only feature)

## HIPAA Compliance Considerations

### Current Implementation
✅ Secure authentication and session management
✅ Audit logging of all actions
✅ Password complexity requirements
✅ Rate limiting and brute force protection
✅ Security headers (Helmet.js)
✅ Token-based patient identification
✅ Session timeout and inactivity detection

### Required for Production

⚠️ **This is a demonstration application. For production HIPAA compliance, you MUST implement:**

1. **HTTPS/TLS Encryption**
   - Deploy behind HTTPS with valid SSL certificates
   - All data transmission must be encrypted

2. **Database with Encryption at Rest**
   - Replace in-memory storage with a proper database (PostgreSQL, MySQL)
   - Implement encryption at rest for all PHI
   - Use encrypted backups

3. **Access Controls**
   - Implement role-based access control (RBAC)
   - Provider credentialing and verification
   - Multi-factor authentication (MFA)

4. **Audit Logging**
   - Persistent audit logs in secure database
   - Minimum 6-year retention (HIPAA requirement: 2555 days)
   - Tamper-proof logging system

5. **Business Associate Agreements**
   - Execute BAAs with all third-party vendors
   - Cloud hosting providers, analytics, etc.

6. **Security Assessment**
   - Conduct security risk analysis
   - Penetration testing
   - Vulnerability assessments
   - Regular security audits

7. **Backup and Disaster Recovery**
   - Encrypted backups with offsite storage
   - Documented disaster recovery plan
   - Regular backup testing

8. **Privacy Policies**
   - HIPAA Privacy Notice
   - Patient consent forms
   - Data breach notification procedures

9. **Training**
   - HIPAA training for all users
   - Security awareness training
   - Documented training records

10. **Physical Security**
    - Secure server infrastructure
    - Access controls to systems
    - Device encryption

## Security Best Practices

### Password Requirements
- Minimum 12 characters
- Must contain:
  - Uppercase letters (A-Z)
  - Lowercase letters (a-z)
  - Numbers (0-9)
  - Special characters (!@#$%^&*(),.?":{}|<>)

### Session Security
- 30-minute inactivity timeout
- Secure, HTTP-only cookies
- CSRF protection
- Session invalidation on logout

### Data Protection
- Never store PHI in browser localStorage
- Clear sensitive data on logout
- Use secure token-based patient identification
- No PHI in URLs or logs

## Browser Compatibility

### Speech Recognition Support
- ✅ Google Chrome (recommended)
- ✅ Microsoft Edge
- ✅ Safari (iOS and macOS)
- ❌ Firefox (limited support)

### General Application Support
- All modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile responsive design

## API Endpoints

### Authentication
- `POST /api/register` - Register new user
- `POST /api/login` - User login
- `POST /api/logout` - User logout
- `GET /api/session` - Check session status

### Patient Tokens
- `POST /api/patient-token` - Generate new patient token
- `POST /api/validate-token` - Validate patient token

### Charting
- `POST /api/save-chart` - Save completed chart

## Development

### Project Structure
```
medical-charting-app/
├── server.js           # Express server and API endpoints
├── package.json        # Dependencies and scripts
├── .env               # Environment configuration
├── .env.example       # Example environment configuration
└── public/
    ├── index.html     # Main application HTML
    ├── app.js         # Client-side JavaScript
    └── styles.css     # Application styles
```

### Adding New Users
Users can self-register through the application, or you can add them programmatically:

```javascript
const bcrypt = require('bcrypt');
const password = await bcrypt.hash('SecurePassword123!', 12);
users.set('doctor@example.com', {
    id: uuid.v4(),
    username: 'doctor@example.com',
    password: password,
    name: 'Dr. Jane Smith',
    npi: '1234567890',
    createdAt: new Date().toISOString()
});
```

## Troubleshooting

### Speech Recognition Not Working
- Ensure you're using Chrome, Edge, or Safari
- Check microphone permissions in browser settings
- Verify microphone is working in system settings
- Use HTTPS in production (required for speech API)

### Session Expires Too Quickly
- Adjust `SESSION_MAX_AGE` in `.env` file
- Default is 1800000ms (30 minutes)

### Login Rate Limiting
- Maximum 5 login attempts per 15 minutes
- Wait 15 minutes or restart server to reset

## Support

For issues, questions, or contributions, please contact your system administrator.

## License

This is a demonstration application for educational purposes.

## Disclaimer

**This application is provided as a demonstration and requires significant additional work for production HIPAA compliance. The developers assume no liability for HIPAA violations or data breaches. Consult with legal and compliance experts before deploying in a healthcare environment.**

---

**Built with security and compliance in mind, but professional review required for production use.**
# medical-charting-app
