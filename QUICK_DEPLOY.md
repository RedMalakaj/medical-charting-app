# Quick Deploy Reference Card

## Fastest Deployment Options

### 🚀 Railway (Easiest - 5 minutes)

1. **Push to GitHub**
   ```bash
   cd C:\Users\Admin\medical-charting-app
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/medical-charting-app.git
   git push -u origin main
   ```

2. **Deploy to Railway**
   - Go to https://railway.app
   - Login with GitHub
   - Click "New Project" → "Deploy from GitHub"
   - Select your repository
   - Click "Deploy"
   - Add environment variables in Settings
   - Click "Generate Domain"
   - Done! 🎉

**Cost**: Free (500 hours/month)

---

### 🔷 Heroku (Easy - 10 minutes)

```bash
# Install Heroku CLI
npm install -g heroku

# Deploy
cd C:\Users\Admin\medical-charting-app
heroku login
heroku create medical-charting-demo
git init
git add .
git commit -m "Deploy to Heroku"
heroku config:set NODE_ENV=production
heroku config:set SESSION_SECRET=$(openssl rand -hex 32)
heroku config:set ENCRYPTION_KEY=$(openssl rand -hex 32)
git push heroku main
heroku open
```

**Cost**: $7/month

---

### 🌊 DigitalOcean (Best for Production - 20 minutes)

```bash
# 1. Create Droplet (Ubuntu 22.04, $6/month)
# 2. SSH into server
ssh root@YOUR_DROPLET_IP

# 3. Run deployment script
curl -o deploy.sh https://raw.githubusercontent.com/YOUR_USERNAME/medical-charting-app/main/deploy.sh
chmod +x deploy.sh
sudo ./deploy.sh

# Follow prompts and you're done!
```

**Cost**: $6/month

---

## Environment Variables Needed

```env
NODE_ENV=production
SESSION_SECRET=<random-32-character-string>
ENCRYPTION_KEY=<random-32-character-string>
SESSION_MAX_AGE=1800000
SESSION_TIMEOUT=1800000
PASSWORD_MIN_LENGTH=12
REQUIRE_COMPLEX_PASSWORD=true
```

Generate secrets:
```bash
openssl rand -hex 32
```

---

## Demo Credentials

**Provider Account:**
- Email: `demo@example.com`
- Password: `DemoPassword123!`

**Admin Account:**
- Email: `admin@example.com`
- Password: `AdminPassword123!`

⚠️ **Change these in production!**

---

## Post-Deployment Checklist

- [ ] Application loads at your URL
- [ ] Can login as provider
- [ ] Can login as admin
- [ ] Can generate patient token
- [ ] Can create new chart
- [ ] Can view chart in admin panel
- [ ] SSL/HTTPS enabled
- [ ] Change default passwords

---

## Troubleshooting

**App won't start:**
```bash
# Check logs
pm2 logs medical-charting  # DigitalOcean
heroku logs --tail         # Heroku
```

**Can't access URL:**
- Check firewall settings
- Verify domain DNS settings
- Wait 5-10 minutes for DNS propagation

**500 Error:**
- Check environment variables are set
- Verify NODE_ENV=production
- Check server logs

---

## Quick Commands

### Railway
```bash
railway login
railway up
railway logs
```

### Heroku
```bash
heroku logs --tail
heroku restart
heroku ps
```

### DigitalOcean
```bash
pm2 logs medical-charting
pm2 restart medical-charting
pm2 status
sudo systemctl restart nginx
```

---

## Support

Full deployment guide: See `DEPLOYMENT_GUIDE.md`

---

**Recommended Path:**
1. Start with **Railway** for instant demo
2. Move to **DigitalOcean** for production demo
3. Add **custom domain** + **SSL** for professional look
