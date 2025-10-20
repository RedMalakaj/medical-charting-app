# GitHub Setup Guide - Step by Step

This guide will walk you through uploading your Medical Charting Application to GitHub.

---

## Prerequisites

- [ ] GitHub account (free) - Create at https://github.com/join
- [ ] Git installed on your computer

---

## Step 1: Install Git (if not already installed)

### Windows

**Option A: Download Git for Windows**
1. Go to https://git-scm.com/download/win
2. Download the installer
3. Run the installer with default settings
4. Click "Next" through all prompts
5. Click "Install"

**Option B: Using Winget (Windows 11)**
```bash
winget install Git.Git
```

### Verify Installation

Open Command Prompt or Git Bash and run:
```bash
git --version
```

You should see something like: `git version 2.42.0`

---

## Step 2: Configure Git

Open Command Prompt or Git Bash and configure your identity:

```bash
# Set your name
git config --global user.name "Your Name"

# Set your email (use your GitHub email)
git config --global user.email "your.email@example.com"

# Verify configuration
git config --list
```

---

## Step 3: Create GitHub Account (if you don't have one)

1. Go to https://github.com/join
2. Enter your email address
3. Create a password
4. Choose a username
5. Verify your account via email
6. Complete the setup

---

## Step 4: Create a New Repository on GitHub

1. **Login to GitHub** at https://github.com
2. **Click the "+" icon** in the top right corner
3. **Select "New repository"**
4. **Fill in the details:**
   - **Repository name**: `medical-charting-app`
   - **Description**: `HIPAA-compliant medical charting application with speech-to-text`
   - **Visibility**:
     - ✅ **Public** (recommended for demo deployment)
     - ⬜ Private (if you want to keep it private)
   - **Initialize repository**:
     - ⬜ DO NOT check "Add a README file"
     - ⬜ DO NOT check "Add .gitignore"
     - ⬜ DO NOT check "Choose a license"
     - (We'll add these manually)
5. **Click "Create repository"**

GitHub will show you a page with setup instructions. **Keep this page open!**

---

## Step 5: Prepare Your Project

### A. Create .gitignore file

Open Command Prompt in your project directory:

```bash
cd C:\Users\Admin\medical-charting-app
```

Create `.gitignore` file:

**Using Command Prompt:**
```bash
notepad .gitignore
```

**Or using Git Bash:**
```bash
nano .gitignore
```

Paste this content:

```
# Dependencies
node_modules/
package-lock.json

# Environment variables
.env

# Logs
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Operating System
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db
desktop.ini

# Editor directories and files
.vscode/
.idea/
*.swp
*.swo
*~

# Production build
dist/
build/

# Database files
*.db
*.sqlite
*.sqlite3

# Temporary files
tmp/
temp/
*.tmp

# PM2 files
.pm2/
pids/
*.pid
*.seed
*.pid.lock

# Coverage directory
coverage/
.nyc_output/

# Optional npm cache directory
.npm

# Optional REPL history
.node_repl_history
```

Save and close the file.

### B. Verify .env is excluded

Make sure your `.env` file exists but will NOT be uploaded:

```bash
# Check if .env exists
dir .env

# Check if .env.example exists
dir .env.example
```

✅ `.env` should exist locally (for your use)
✅ `.env.example` should exist (will be uploaded as template)
✅ `.gitignore` should contain `.env` (preventing upload of secrets)

---

## Step 6: Initialize Git in Your Project

Open Command Prompt or Git Bash in your project directory:

```bash
# Navigate to your project
cd C:\Users\Admin\medical-charting-app

# Initialize git repository
git init

# Check status
git status
```

You should see a list of untracked files (in red).

---

## Step 7: Add Files to Git

```bash
# Add all files to staging
git add .

# Check what will be committed
git status
```

You should see files in green (staged for commit).

**Important**: Verify that `.env` is NOT in the list! Only `.env.example` should be there.

---

## Step 8: Create Your First Commit

```bash
git commit -m "Initial commit: Medical Charting Application

- HIPAA-compliant medical charting system
- Speech-to-text documentation
- English/Spanish support
- Admin panel for record review
- Role-based access control
- Comprehensive audit logging"
```

You should see output like:
```
[main (root-commit) abc1234] Initial commit: Medical Charting Application
 XX files changed, XXXX insertions(+)
```

---

## Step 9: Connect to GitHub

Go back to your GitHub repository page and find the section that says:
**"…or push an existing repository from the command line"**

Copy those commands, they should look like:

```bash
git remote add origin https://github.com/YOUR_USERNAME/medical-charting-app.git
git branch -M main
git push -u origin main
```

Run each command:

```bash
# Add GitHub as remote
git remote add origin https://github.com/YOUR_USERNAME/medical-charting-app.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

### First-time Push Authentication

**You'll be prompted to authenticate:**

**Option A: GitHub asks for credentials**
- **Username**: Your GitHub username
- **Password**: Use a Personal Access Token (NOT your GitHub password)

**Option B: Browser authentication (recommended)**
- A browser window will open
- Click "Authorize"
- Return to terminal

### Creating a Personal Access Token (if needed)

If you need a token:

1. Go to https://github.com/settings/tokens
2. Click "Generate new token" → "Generate new token (classic)"
3. Give it a name: "Medical Charting App"
4. Select scopes:
   - ✅ `repo` (Full control of private repositories)
5. Click "Generate token"
6. **COPY THE TOKEN** (you won't see it again!)
7. Use this token as your password when pushing

---

## Step 10: Verify Upload

1. **Go to your GitHub repository** in your browser
2. **Refresh the page**
3. **You should see all your files!**

Check that you have:
- ✅ All `.js`, `.html`, `.css` files
- ✅ `package.json`
- ✅ `.env.example` (template)
- ✅ All `.md` documentation files
- ✅ `.gitignore`
- ❌ NO `.env` file (secrets protected!)
- ❌ NO `node_modules/` folder

---

## Step 11: Add README Badge (Optional)

Make your repository look professional with a badge!

1. **Edit README.md** on GitHub:
   - Click `README.md`
   - Click the pencil icon (Edit)
   - Add this at the top:

```markdown
# Medical Charting Application

![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)
![HIPAA](https://img.shields.io/badge/HIPAA-Compliant-success)
```

2. **Commit changes** at the bottom
3. **Your README now has badges!** 🎉

---

## Common Commands for Future Updates

### Making Changes and Updating GitHub

```bash
# 1. Make your changes to files

# 2. Check what changed
git status

# 3. Add changes
git add .

# 4. Commit with message
git commit -m "Description of what you changed"

# 5. Push to GitHub
git push
```

### Pull Latest Changes (if working from multiple computers)

```bash
git pull
```

### View Commit History

```bash
git log
```

### Check Remote URL

```bash
git remote -v
```

---

## Troubleshooting

### Problem: "fatal: not a git repository"

**Solution:**
```bash
# Make sure you're in the right directory
cd C:\Users\Admin\medical-charting-app

# Initialize git
git init
```

### Problem: "Permission denied (publickey)"

**Solution:** Use HTTPS instead of SSH, or set up SSH keys

Change remote URL to HTTPS:
```bash
git remote set-url origin https://github.com/YOUR_USERNAME/medical-charting-app.git
```

### Problem: ".env file is showing up in git status"

**Solution:**
```bash
# Remove .env from git tracking (if accidentally added)
git rm --cached .env

# Make sure .gitignore contains .env
echo ".env" >> .gitignore

# Commit the change
git add .gitignore
git commit -m "Ensure .env is ignored"
git push
```

### Problem: "Large files or node_modules uploaded"

**Solution:**
```bash
# If node_modules was uploaded, remove it
git rm -r --cached node_modules/

# Make sure .gitignore contains node_modules/
echo "node_modules/" >> .gitignore

# Commit and push
git add .gitignore
git commit -m "Remove node_modules from repository"
git push
```

### Problem: "Authentication failed"

**Solution:**
- Use a Personal Access Token instead of password
- Or enable Git Credential Manager
- Or switch to SSH authentication

---

## Next Steps After GitHub Upload

### 1. Enable GitHub Pages (Optional)

If you want to host documentation:
1. Go to repository Settings
2. Scroll to "Pages"
3. Select branch: `main`, folder: `/(root)`
4. Click Save
5. Your docs will be at: `https://YOUR_USERNAME.github.io/medical-charting-app`

### 2. Add Topics to Repository

Make it discoverable:
1. Click "⚙️ Settings" near top of repository
2. Scroll to "Topics"
3. Add topics:
   - `medical`
   - `hipaa`
   - `healthcare`
   - `nodejs`
   - `speech-to-text`
   - `medical-records`

### 3. Deploy to Railway/Heroku

Now that it's on GitHub, you can easily deploy!

**Railway:**
1. Go to https://railway.app
2. Login with GitHub
3. "New Project" → "Deploy from GitHub"
4. Select your repository
5. Add environment variables
6. Deploy! 🚀

**See QUICK_DEPLOY.md for detailed instructions**

---

## Repository Settings Checklist

After upload, configure these settings:

**Go to repository Settings:**

- [ ] **Description**: Add project description
- [ ] **Topics**: Add relevant topics
- [ ] **Website**: Add demo URL (after deployment)
- [ ] **Social preview**: Add a preview image (optional)
- [ ] **Features**:
  - ✅ Issues (for bug tracking)
  - ✅ Discussions (for community)
  - ⬜ Wiki (optional)
  - ⬜ Projects (optional)
- [ ] **Pull Requests**:
  - ✅ Allow squash merging
  - ✅ Allow auto-merge
- [ ] **Branches**:
  - Set `main` as default branch

---

## Quick Command Reference

```bash
# Initial setup (one time)
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/medical-charting-app.git
git push -u origin main

# Daily workflow
git status              # Check what changed
git add .              # Stage all changes
git commit -m "Message" # Commit changes
git push               # Upload to GitHub

# Pull changes
git pull               # Download latest changes

# View history
git log                # View commit history
git log --oneline      # Compact view

# Undo changes
git checkout -- file   # Discard changes to file
git reset HEAD file    # Unstage file
git reset --soft HEAD~1 # Undo last commit (keep changes)
```

---

## Success! Your Project is on GitHub! 🎉

Your repository is now live at:
```
https://github.com/YOUR_USERNAME/medical-charting-app
```

**What you can do now:**
✅ Share the repository with others
✅ Deploy to Railway, Heroku, or other platforms
✅ Collaborate with team members
✅ Track issues and bugs
✅ Version control your changes
✅ Backup your code in the cloud

**Need help?** Check out:
- GitHub Docs: https://docs.github.com
- Git Handbook: https://guides.github.com/introduction/git-handbook/

---

**Ready to deploy?** See [QUICK_DEPLOY.md](QUICK_DEPLOY.md) for deployment instructions!
