# Deployment Guide - Medical Charting Application Demo

This guide provides step-by-step instructions for deploying the Medical Charting Application to a server for demo purposes.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Deployment Options](#deployment-options)
3. [Option 1: Deploy to DigitalOcean (Recommended)](#option-1-digitalocean-droplet)
4. [Option 2: Deploy to Heroku](#option-2-heroku)
5. [Option 3: Deploy to AWS EC2](#option-3-aws-ec2)
6. [Option 4: Deploy to Railway](#option-4-railway)
7. [Post-Deployment Configuration](#post-deployment-configuration)
8. [SSL/HTTPS Setup](#ssl-https-setup)
9. [Monitoring and Maintenance](#monitoring-and-maintenance)

---

## Prerequisites

Before deploying, ensure you have:

- [ ] A GitHub account (for code repository)
- [ ] Domain name (optional but recommended)
- [ ] Credit card for cloud service (most offer free tiers)
- [ ] Basic terminal/command line knowledge

---

## Deployment Options

### Quick Comparison

| Platform | Cost | Difficulty | Setup Time | Best For |
|----------|------|------------|------------|----------|
| Railway | Free tier | Easy | 10 min | Quick demos |
| Heroku | $7/month | Easy | 15 min | Small demos |
| DigitalOcean | $6/month | Medium | 30 min | Production-ready |
| AWS EC2 | $5-10/month | Hard | 45 min | Enterprise demos |

---

## Option 1: DigitalOcean Droplet

**Recommended for production-ready demos**

### Step 1: Create DigitalOcean Account

1. Go to https://www.digitalocean.com
2. Sign up for an account
3. Verify your email
4. Add payment method (first $200 credit for 60 days available)

### Step 2: Create a Droplet

1. Click **"Create"** → **"Droplets"**
2. Choose configuration:
   - **Image**: Ubuntu 22.04 LTS
   - **Plan**: Basic ($6/month - 1GB RAM)
   - **Datacenter**: Choose closest to your users
   - **Authentication**: SSH keys (recommended) or Password
   - **Hostname**: `medical-charting-demo`
3. Click **"Create Droplet"**
4. Wait 1-2 minutes for creation
5. Copy the IP address

### Step 3: Connect to Server

```bash
# If using SSH key:
ssh root@YOUR_DROPLET_IP

# If using password:
ssh root@YOUR_DROPLET_IP
# Enter password when prompted
```

### Step 4: Install Node.js and Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18 (LTS)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v18.x.x
npm --version   # Should show 9.x.x

# Install PM2 (process manager)
sudo npm install -g pm2

# Install Nginx (reverse proxy)
sudo apt install -y nginx

# Install Git
sudo apt install -y git
```

### Step 5: Upload Application Files

**Option A: Using Git (Recommended)**

```bash
# On your local machine, create GitHub repository
# 1. Go to github.com, create new repository "medical-charting-app"
# 2. In your local project:
cd C:\Users\Admin\medical-charting-app
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/medical-charting-app.git
git push -u origin main

# On your server:
cd /var/www
sudo git clone https://github.com/YOUR_USERNAME/medical-charting-app.git
cd medical-charting-app
```

**Option B: Using SCP (if not using Git)**

```bash
# On your local machine (Windows):
# Using Git Bash or WSL:
scp -r C:/Users/Admin/medical-charting-app root@YOUR_DROPLET_IP:/var/www/

# On Mac/Linux:
scp -r /path/to/medical-charting-app root@YOUR_DROPLET_IP:/var/www/
```

### Step 6: Configure Environment

```bash
# On server
cd /var/www/medical-charting-app

# Create production .env file
cat > .env << 'EOF'
# Server Configuration
PORT=3000
NODE_ENV=production

# Session Security - CHANGE THESE!
SESSION_SECRET=$(openssl rand -hex 32)
SESSION_MAX_AGE=1800000

# Encryption - CHANGE THIS!
ENCRYPTION_KEY=$(openssl rand -hex 32)

# Application Settings
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_TIME=900000
SESSION_TIMEOUT=1800000

# HIPAA Compliance Settings
AUDIT_LOG_RETENTION_DAYS=2555
PASSWORD_MIN_LENGTH=12
REQUIRE_COMPLEX_PASSWORD=true
EOF

# Generate secure random keys
echo "SESSION_SECRET=$(openssl rand -hex 32)" >> .env
echo "ENCRYPTION_KEY=$(openssl rand -hex 32)" >> .env

# Install dependencies
npm install --production
```

### Step 7: Start Application with PM2

```bash
# Start application
pm2 start server.js --name medical-charting

# Configure PM2 to start on boot
pm2 startup systemd
# Copy and run the command it outputs

pm2 save

# Check status
pm2 status

# View logs
pm2 logs medical-charting
```

### Step 8: Configure Nginx Reverse Proxy

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/medical-charting
```

Paste this configuration:

```nginx
server {
    listen 80;
    server_name YOUR_DOMAIN_OR_IP;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Increase client body size for file uploads
    client_max_body_size 10M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/medical-charting /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx

# Enable Nginx on boot
sudo systemctl enable nginx
```

### Step 9: Configure Firewall

```bash
# Enable UFW firewall
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable

# Check status
sudo ufw status
```

### Step 10: Test Deployment

```bash
# Test from server
curl http://localhost:3000/health

# Test from your browser
# Visit: http://YOUR_DROPLET_IP
```

---

## Option 2: Heroku

**Good for quick, easy deployment**

### Step 1: Install Heroku CLI

```bash
# Windows (using npm):
npm install -g heroku

# Mac:
brew tap heroku/brew && brew install heroku

# Verify installation
heroku --version
```

### Step 2: Prepare Application

```bash
# In your project directory
cd C:\Users\Admin\medical-charting-app

# Create Procfile
echo "web: node server.js" > Procfile

# Create .gitignore
echo "node_modules/
.env
*.log" > .gitignore

# Initialize git if not already done
git init
git add .
git commit -m "Initial commit"
```

### Step 3: Create Heroku App

```bash
# Login to Heroku
heroku login

# Create app
heroku create medical-charting-demo

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set SESSION_SECRET=$(openssl rand -hex 32)
heroku config:set ENCRYPTION_KEY=$(openssl rand -hex 32)
heroku config:set SESSION_MAX_AGE=1800000
heroku config:set SESSION_TIMEOUT=1800000
heroku config:set PASSWORD_MIN_LENGTH=12
heroku config:set REQUIRE_COMPLEX_PASSWORD=true
```

### Step 4: Deploy

```bash
# Deploy to Heroku
git push heroku main

# Open app
heroku open

# View logs
heroku logs --tail
```

### Step 5: Scale (if needed)

```bash
# Ensure at least one web dyno is running
heroku ps:scale web=1

# Check status
heroku ps
```

---

## Option 3: AWS EC2

**Best for enterprise demos**

### Step 1: Create AWS Account

1. Go to https://aws.amazon.com
2. Create account (12 months free tier)
3. Verify payment method

### Step 2: Launch EC2 Instance

1. Go to EC2 Dashboard
2. Click **"Launch Instance"**
3. Configure:
   - **Name**: medical-charting-demo
   - **AMI**: Ubuntu Server 22.04 LTS
   - **Instance Type**: t2.micro (free tier)
   - **Key Pair**: Create new or use existing
   - **Security Group**: Create new with rules:
     - SSH (22) from your IP
     - HTTP (80) from anywhere
     - HTTPS (443) from anywhere
     - Custom TCP (3000) from anywhere (for testing)
4. Click **"Launch Instance"**

### Step 3: Connect and Setup

```bash
# Connect to instance
ssh -i your-key.pem ubuntu@YOUR_EC2_PUBLIC_IP

# Follow same steps as DigitalOcean (Steps 4-9)
```

### Step 4: Configure Security Groups

1. Go to EC2 → Security Groups
2. Edit inbound rules:
   - Add HTTP (80)
   - Add HTTPS (443)
   - Restrict SSH (22) to your IP only

---

## Option 4: Railway

**Easiest deployment - Click and deploy**

### Step 1: Create Railway Account

1. Go to https://railway.app
2. Sign up with GitHub
3. Authorize Railway

### Step 2: Deploy from GitHub

1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Authorize Railway to access your repositories
4. Select your `medical-charting-app` repository
5. Railway auto-detects Node.js

### Step 3: Configure Environment Variables

1. Click on your deployment
2. Go to **"Variables"** tab
3. Add variables:
   ```
   NODE_ENV=production
   SESSION_SECRET=<generate-random-32-chars>
   ENCRYPTION_KEY=<generate-random-32-chars>
   SESSION_MAX_AGE=1800000
   SESSION_TIMEOUT=1800000
   PASSWORD_MIN_LENGTH=12
   REQUIRE_COMPLEX_PASSWORD=true
   ```

### Step 4: Deploy

1. Railway automatically deploys
2. Click **"Settings"** → **"Generate Domain"**
3. Your app is live at: `your-app.railway.app`

---

## Post-Deployment Configuration

### 1. Update Session Configuration

For production, update `.env`:

```env
NODE_ENV=production
SESSION_SECRET=<your-long-random-secret>
```

### 2. Create Demo Data (Optional)

```bash
# SSH into your server
# Create some sample patient charts for demo

# The demo accounts are automatically created:
# Provider: demo@example.com / DemoPassword123!
# Admin: admin@example.com / AdminPassword123!
```

### 3. Set Up Custom Domain (Optional)

#### For DigitalOcean/AWS:

1. Purchase domain (e.g., from Namecheap, GoDaddy)
2. Add A record pointing to your server IP:
   ```
   Type: A
   Host: @
   Value: YOUR_SERVER_IP
   TTL: 3600
   ```
3. Add www subdomain:
   ```
   Type: CNAME
   Host: www
   Value: yourdomain.com
   TTL: 3600
   ```

#### For Heroku/Railway:

Follow platform-specific custom domain instructions in their documentation.

---

## SSL/HTTPS Setup

### Using Let's Encrypt (Free SSL)

**For DigitalOcean/AWS with Nginx:**

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Enter your email
# Agree to terms
# Choose redirect HTTP to HTTPS

# Test auto-renewal
sudo certbot renew --dry-run
```

**For Heroku:**
```bash
heroku certs:auto:enable
```

**For Railway:**
- SSL is automatic with Railway domains
- For custom domains, SSL is also automatic

---

## Monitoring and Maintenance

### 1. Server Monitoring (DigitalOcean/AWS)

```bash
# View PM2 logs
pm2 logs medical-charting

# Monitor resources
pm2 monit

# Restart application
pm2 restart medical-charting

# View Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 2. Application Updates

```bash
# Pull latest changes
cd /var/www/medical-charting-app
git pull origin main

# Install new dependencies
npm install --production

# Restart application
pm2 restart medical-charting
```

### 3. Backup Strategy

```bash
# Create backup script
sudo nano /usr/local/bin/backup-medical-charting.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/medical-charting"
APP_DIR="/var/www/medical-charting-app"

mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/backup_$DATE.tar.gz $APP_DIR

# Keep only last 7 backups
find $BACKUP_DIR -name "backup_*.tar.gz" -mtime +7 -delete
```

```bash
# Make executable
sudo chmod +x /usr/local/bin/backup-medical-charting.sh

# Add to crontab (daily at 2 AM)
sudo crontab -e
# Add: 0 2 * * * /usr/local/bin/backup-medical-charting.sh
```

### 4. Performance Monitoring

```bash
# Install monitoring tools
sudo apt install htop -y

# Check resource usage
htop

# Check disk space
df -h

# Check memory
free -h
```

---

## Security Checklist

Before going live with demo:

- [ ] Change default passwords (admin, demo accounts)
- [ ] Set strong SESSION_SECRET and ENCRYPTION_KEY
- [ ] Enable SSL/HTTPS
- [ ] Configure firewall (allow only 80, 443, SSH)
- [ ] Restrict SSH to your IP only
- [ ] Set up automatic security updates
- [ ] Configure backup schedule
- [ ] Review audit logs regularly
- [ ] Set up monitoring alerts

---

## Demo Access Information

After deployment, provide demo users with:

### Provider Access
- URL: `https://yourdomain.com` or `http://YOUR_IP`
- Email: `demo@example.com`
- Password: `DemoPassword123!`

### Admin Access
- URL: `https://yourdomain.com/admin`
- Email: `admin@example.com`
- Password: `AdminPassword123!`

---

## Troubleshooting

### Application Won't Start

```bash
# Check PM2 logs
pm2 logs medical-charting

# Check if port 3000 is in use
sudo lsof -i :3000

# Check environment variables
pm2 env medical-charting
```

### Can't Access Website

```bash
# Check Nginx status
sudo systemctl status nginx

# Check firewall
sudo ufw status

# Test local connection
curl http://localhost:3000/health
```

### SSL Certificate Issues

```bash
# Renew manually
sudo certbot renew

# Check certificate expiry
sudo certbot certificates
```

### Memory Issues

```bash
# Check memory usage
free -h

# Restart application
pm2 restart medical-charting

# Consider upgrading server if needed
```

---

## Cost Estimates

### Monthly Costs for Demo

| Platform | Cost | Included |
|----------|------|----------|
| Railway | Free | 500 hours/month |
| Heroku | $7 | 1 dyno |
| DigitalOcean | $6 | 1GB RAM, 25GB SSD |
| AWS EC2 | Free-$10 | t2.micro (1yr free) |

### Domain Name
- $10-15/year (optional)

### SSL Certificate
- Free with Let's Encrypt

---

## Support and Resources

- **DigitalOcean**: https://docs.digitalocean.com
- **Heroku**: https://devcenter.heroku.com
- **AWS**: https://docs.aws.amazon.com
- **Railway**: https://docs.railway.app
- **Let's Encrypt**: https://letsencrypt.org
- **PM2**: https://pm2.keymetrics.io

---

## Next Steps

1. Choose deployment platform based on your needs
2. Follow step-by-step guide above
3. Configure SSL/HTTPS for security
4. Set up monitoring and backups
5. Share demo URL with potential users
6. Monitor usage and feedback

**Recommended for Demo**: Start with Railway (easiest) or DigitalOcean (most control)

---

**Last Updated**: 2025-10-20
**Version**: 1.0
