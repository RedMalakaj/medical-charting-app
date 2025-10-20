# Troubleshooting Guide

## "Failed to generate token" Error

This error typically occurs for one of these reasons:

### 1. Server Not Running
**Symptom**: "Network error. Please make sure the server is running and try again."

**Solution**:
```bash
cd C:\Users\Admin\medical-charting-app
npm start
```

The server should display:
```
Medical Charting Application running on port 3000
Environment: development
HIPAA compliance features enabled
Demo user created: demo@example.com / DemoPassword123!
```

### 2. Not Logged In
**Symptom**: "Session expired. Please log in again."

**Solution**:
1. Make sure you're logged in
2. Use the demo credentials:
   - Email: `demo@example.com`
   - Password: `DemoPassword123!`

### 3. Session Expired
**Symptom**: Token generation fails after being idle

**Solution**:
- Sessions expire after 30 minutes of inactivity
- Simply log in again
- Adjust `SESSION_TIMEOUT` in `.env` if needed

### 4. NODE_ENV Set to Production (without HTTPS)
**Symptom**: Can't login or session doesn't persist

**Solution**:
Edit the `.env` file and change:
```env
NODE_ENV=development
```

For local testing, always use `development` mode.

## Common Issues

### Cannot Login

**Check 1**: Verify credentials
- Default: `demo@example.com` / `DemoPassword123!`

**Check 2**: Check password requirements
- Minimum 12 characters
- Must have uppercase, lowercase, number, and special character

**Check 3**: Check for rate limiting
- Maximum 5 failed attempts per 15 minutes
- Wait 15 minutes or restart server

### Speech Recognition Not Working

**Check 1**: Browser compatibility
- ✅ Use Chrome, Edge, or Safari
- ❌ Firefox has limited support

**Check 2**: Microphone permissions
- Allow microphone access when prompted
- Check browser settings > Site Settings > Microphone

**Check 3**: HTTPS requirement (Production only)
- Speech API requires HTTPS in production
- Works on localhost (HTTP) in development

### Session Keeps Expiring

**Check 1**: Check NODE_ENV setting
```env
NODE_ENV=development  # For local testing
```

**Check 2**: Increase session timeout
Edit `.env`:
```env
SESSION_TIMEOUT=3600000  # 1 hour (in milliseconds)
SESSION_MAX_AGE=3600000  # 1 hour
```

**Check 3**: Check browser cookies
- Make sure cookies are enabled
- Clear browser cache and cookies
- Try in an incognito/private window

### Port Already in Use

**Symptom**: `EADDRINUSE: address already in use :::3000`

**Solution**:
```bash
# Find and kill the process using port 3000
# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F

# Or change the port in .env:
PORT=3001
```

### Dependencies Not Installed

**Symptom**: `Cannot find module 'express'` or similar

**Solution**:
```bash
cd C:\Users\Admin\medical-charting-app
npm install
```

## Testing the Application

### Step-by-Step Test

1. **Start the server**:
```bash
npm start
```

2. **Open browser**:
- Navigate to `http://localhost:3000`

3. **Login**:
- Email: `demo@example.com`
- Password: `DemoPassword123!`

4. **Generate token**:
- Click "Generate Patient Token"
- Token should appear immediately
- Copy the token

5. **Create chart**:
- Click "New Chart"
- Paste the token
- Click "Validate Token"
- Fill in the SOAP form
- Click "Save Chart"

### Verify Server is Working

Open a new terminal and run:
```bash
curl http://localhost:3000/health
```

Should return:
```json
{"status":"ok","timestamp":"2025-10-20T..."}
```

## Browser Console Debugging

1. Open browser Developer Tools (F12)
2. Go to Console tab
3. Look for error messages in red
4. Common errors and solutions:

**Error**: `Failed to fetch`
- **Solution**: Server is not running. Start with `npm start`

**Error**: `Unexpected token < in JSON`
- **Solution**: Server returned HTML instead of JSON (usually a 404). Check the API endpoint.

**Error**: `401 Unauthorized`
- **Solution**: Not logged in or session expired. Log in again.

## Server Logs

The server logs important information. Look for:

```
[AUDIT] {"timestamp":"...","userId":"...","action":"TOKEN_GENERATED",...}
```

Common log messages:
- `LOGIN_SUCCESS` - User logged in successfully
- `LOGIN_FAILED` - Login attempt failed
- `TOKEN_GENERATED` - Patient token created
- `TOKEN_VALIDATED` - Token validated successfully
- `CHART_SAVED` - Chart saved successfully

## Reset Everything

If all else fails, reset the application:

1. **Stop the server** (Ctrl+C)

2. **Clear node_modules**:
```bash
cd C:\Users\Admin\medical-charting-app
rm -rf node_modules
rm package-lock.json
```

3. **Reinstall**:
```bash
npm install
```

4. **Reset .env**:
```bash
cp .env.example .env
```

Edit `.env` and set:
```env
NODE_ENV=development
```

5. **Restart**:
```bash
npm start
```

## Getting Help

When asking for help, provide:
1. Error message (exact text)
2. Browser console logs (F12 > Console)
3. Server console output
4. Steps to reproduce
5. Browser and version
6. Node.js version (`node --version`)

## Quick Reference

### Essential Commands
```bash
# Start server
npm start

# Start with auto-reload (development)
npm run dev

# Check Node version
node --version

# Check if port 3000 is in use
netstat -ano | findstr :3000
```

### Essential URLs
- Application: `http://localhost:3000`
- Health check: `http://localhost:3000/health`

### Default Credentials
- Username: `demo@example.com`
- Password: `DemoPassword123!`
