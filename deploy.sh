#!/bin/bash

# Medical Charting Application - Quick Deployment Script
# This script automates the deployment process on Ubuntu servers

set -e  # Exit on error

echo "========================================"
echo "Medical Charting App - Deployment Script"
echo "========================================"
echo ""

# Check if running as root
if [ "$EUID" -ne 0 ]; then
    echo "Please run as root (use sudo)"
    exit 1
fi

# Update system
echo "Step 1: Updating system..."
apt update && apt upgrade -y

# Install Node.js
echo "Step 2: Installing Node.js..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
    apt install -y nodejs
fi

node_version=$(node --version)
echo "Node.js $node_version installed"

# Install PM2
echo "Step 3: Installing PM2..."
npm install -g pm2

# Install Nginx
echo "Step 4: Installing Nginx..."
apt install -y nginx

# Install Certbot for SSL
echo "Step 5: Installing Certbot..."
apt install -y certbot python3-certbot-nginx

# Create application directory
echo "Step 6: Setting up application directory..."
mkdir -p /var/www/medical-charting-app
cd /var/www/medical-charting-app

# Check if Git repository exists
if [ -d ".git" ]; then
    echo "Git repository exists, pulling latest changes..."
    git pull
else
    echo "Note: Please clone your repository to /var/www/medical-charting-app"
    echo "Or copy your application files there manually"
fi

# Generate secure secrets
echo "Step 7: Generating secure secrets..."
SESSION_SECRET=$(openssl rand -hex 32)
ENCRYPTION_KEY=$(openssl rand -hex 32)

# Create .env file
cat > .env << EOF
# Server Configuration
PORT=3000
NODE_ENV=production

# Session Security
SESSION_SECRET=$SESSION_SECRET
SESSION_MAX_AGE=1800000

# Encryption
ENCRYPTION_KEY=$ENCRYPTION_KEY

# Application Settings
MAX_LOGIN_ATTEMPTS=5
LOCKOUT_TIME=900000
SESSION_TIMEOUT=1800000

# HIPAA Compliance Settings
AUDIT_LOG_RETENTION_DAYS=2555
PASSWORD_MIN_LENGTH=12
REQUIRE_COMPLEX_PASSWORD=true
EOF

echo "Environment file created with secure secrets"

# Install dependencies
if [ -f "package.json" ]; then
    echo "Step 8: Installing dependencies..."
    npm install --production
else
    echo "Warning: package.json not found. Skipping npm install."
fi

# Configure Nginx
echo "Step 9: Configuring Nginx..."
read -p "Enter your domain name (or server IP): " DOMAIN_NAME

cat > /etc/nginx/sites-available/medical-charting << EOF
server {
    listen 80;
    server_name $DOMAIN_NAME;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    client_max_body_size 10M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Enable site
ln -sf /etc/nginx/sites-available/medical-charting /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# Test Nginx configuration
nginx -t

# Restart Nginx
systemctl restart nginx
systemctl enable nginx

# Configure firewall
echo "Step 10: Configuring firewall..."
ufw allow OpenSSH
ufw allow 'Nginx Full'
echo "y" | ufw enable

# Start application with PM2
echo "Step 11: Starting application..."
if [ -f "server.js" ]; then
    pm2 stop medical-charting 2>/dev/null || true
    pm2 delete medical-charting 2>/dev/null || true
    pm2 start server.js --name medical-charting
    pm2 save

    # Configure PM2 to start on boot
    env PATH=$PATH:/usr/bin pm2 startup systemd -u root --hp /root
else
    echo "Warning: server.js not found. Cannot start application."
fi

# SSL Setup
echo ""
echo "Step 12: SSL Certificate Setup"
read -p "Would you like to set up SSL with Let's Encrypt? (y/n): " SETUP_SSL

if [ "$SETUP_SSL" = "y" ]; then
    read -p "Enter your email for SSL certificate notifications: " EMAIL
    certbot --nginx -d $DOMAIN_NAME --non-interactive --agree-tos -m $EMAIL --redirect
    echo "SSL certificate installed successfully!"
fi

# Create backup script
echo "Step 13: Setting up automated backups..."
cat > /usr/local/bin/backup-medical-charting.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/medical-charting"
APP_DIR="/var/www/medical-charting-app"

mkdir -p $BACKUP_DIR
tar -czf $BACKUP_DIR/backup_$DATE.tar.gz $APP_DIR

# Keep only last 7 backups
find $BACKUP_DIR -name "backup_*.tar.gz" -mtime +7 -delete
EOF

chmod +x /usr/local/bin/backup-medical-charting.sh

# Add to crontab (daily at 2 AM)
(crontab -l 2>/dev/null; echo "0 2 * * * /usr/local/bin/backup-medical-charting.sh") | crontab -

echo ""
echo "========================================"
echo "Deployment Complete!"
echo "========================================"
echo ""
echo "Application URL: http://$DOMAIN_NAME"
if [ "$SETUP_SSL" = "y" ]; then
    echo "Secure URL: https://$DOMAIN_NAME"
fi
echo ""
echo "Demo Accounts:"
echo "  Provider: demo@example.com / DemoPassword123!"
echo "  Admin: admin@example.com / AdminPassword123!"
echo ""
echo "Useful Commands:"
echo "  View logs: pm2 logs medical-charting"
echo "  Restart app: pm2 restart medical-charting"
echo "  Check status: pm2 status"
echo "  View Nginx logs: tail -f /var/log/nginx/access.log"
echo ""
echo "Security Secrets (SAVE THESE):"
echo "  SESSION_SECRET: $SESSION_SECRET"
echo "  ENCRYPTION_KEY: $ENCRYPTION_KEY"
echo ""
echo "Next Steps:"
echo "  1. Test your application at http://$DOMAIN_NAME"
echo "  2. Change default demo passwords"
echo "  3. Review security settings"
echo "  4. Set up monitoring"
echo ""
