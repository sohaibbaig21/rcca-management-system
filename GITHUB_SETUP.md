# GitHub Setup Guide 🐙

This guide will help you upload your RCCA Management System project to GitHub and set it up for collaboration.

## 🗂️ What to Upload vs What to Ignore

### ✅ Files to UPLOAD (Include in Repository)
```
📁 Root Directory
├── 📄 README.md                    ✓ Essential project documentation
├── 📄 .gitignore                   ✓ Tells Git what files to ignore
├── 📄 DEPLOYMENT.md                ✓ Deployment instructions
├── 📄 CONTRIBUTING.md              ✓ Contribution guidelines
├── 📄 GITHUB_SETUP.md              ✓ This setup guide
├── 📄 package.json                 ✓ Root project dependencies
├── 📄 package-lock.json            ✓ Lock file for dependencies
│
├── 📁 backend/
│   ├── 📄 package.json             ✓ Backend dependencies
│   ├── 📄 package-lock.json        ✓ Backend lock file
│   ├── 📄 .env.example             ✓ Environment template
│   ├── 📄 server.js                ✓ Main server file
│   ├── 📁 models/                  ✓ Database models
│   ├── 📁 routes/                  ✓ API routes
│   └── 📄 *.js files               ✓ All JavaScript files
│
└── 📁 project/
    ├── 📄 package.json             ✓ Frontend dependencies
    ├── 📄 package-lock.json        ✓ Frontend lock file
    ├── 📄 index.html               ✓ Main HTML file
    ├── 📄 vite.config.ts           ✓ Build configuration
    ├── 📄 tsconfig.json            ✓ TypeScript configuration
    ├── 📄 tailwind.config.js       ✓ Styling configuration
    ├── 📁 src/                     ✓ All source code
    └── 📄 *.ts, *.tsx files        ✓ All TypeScript files
```

### ❌ Files to IGNORE (Excluded by .gitignore)
```
📁 What NOT to Upload
├── 📁 node_modules/                ❌ Dependencies (auto-installed)
├── 📁 backend/node_modules/        ❌ Backend dependencies
├── 📁 project/node_modules/        ❌ Frontend dependencies
├── 📁 dist/                        ❌ Build output
├── 📁 build/                       ❌ Build output
├── 📄 .env                         ❌ Environment variables (secrets!)
├── 📄 backend/.env                 ❌ Backend environment
├── 📄 *.log                        ❌ Log files
├── 📁 .vscode/                     ❌ Editor settings
├── 📄 Thumbs.db                    ❌ System files
└── 📄 .DS_Store                    ❌ macOS system files
```

## 🚨 CRITICAL SECURITY NOTICE

### ⚠️ NEVER Upload These Files:
- `.env` files (contain API keys and secrets)
- `config/secrets.js` or similar files with credentials
- Any files containing passwords, API keys, or database credentials

### 🔑 API Key Security
Your project currently has a hardcoded API key in the code. This has been fixed, but you need to:

1. **Remove the old API key** from your Google Cloud Console
2. **Generate a new API key** 
3. **Add it to your `.env` file** (not committed to Git)

## 📋 Step-by-Step GitHub Upload

### 1. Initialize Git Repository
```bash
# Navigate to your project root
cd project-bolt-sb1-rjke9urt

# Initialize Git (if not already done)
git init

# Add all files to staging
git add .

# Check what will be committed (should NOT include node_modules, .env, etc.)
git status

# Make initial commit
git commit -m "feat: initial commit - RCCA Management System"
```

### 2. Create GitHub Repository
1. Go to [GitHub.com](https://github.com)
2. Click "+" → "New repository"
3. **Repository name**: `rcca-management-system` (or your preferred name)
4. **Description**: "Root Cause Corrective Action Management Platform for Manufacturing Operations"
5. **Public/Private**: Choose based on your needs
6. **DO NOT** initialize with README (you already have one)
7. Click "Create repository"

### 3. Connect Local Repository to GitHub
```bash
# Add GitHub remote (replace with your actual repository URL)
git remote add origin https://github.com/YOUR_USERNAME/rcca-management-system.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### 4. Verify Upload
✅ **Check that these are uploaded:**
- All source code files
- README.md with proper documentation
- package.json files
- Configuration files (vite.config.ts, tsconfig.json, etc.)

❌ **Verify these are NOT uploaded:**
- node_modules folders
- .env files
- dist/build folders
- Log files

## 🔧 Environment Setup for Collaborators

### For New Team Members
When someone clones your repository, they need to:

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/rcca-management-system.git
cd rcca-management-system

# 2. Set up backend
cd backend
npm install
cp .env.example .env
# Edit .env with their own API keys and database URL
npm run dev

# 3. Set up frontend (new terminal window)
cd ../project
npm install
npm run dev
```

### Required Environment Variables
Each team member needs to create their own `.env` file in the `backend/` directory:
```env
MONGODB_URI=mongodb://localhost:27017/rcca_db
PORT=5000
GEMINI_API_KEY=their_own_api_key_here
NODE_ENV=development
```

## 🔄 Ongoing Development Workflow

### For Regular Development
```bash
# 1. Pull latest changes
git pull origin main

# 2. Create feature branch
git checkout -b feature/your-feature-name

# 3. Make changes and test

# 4. Commit changes
git add .
git commit -m "feat: describe your changes"

# 5. Push feature branch
git push origin feature/your-feature-name

# 6. Create Pull Request on GitHub
```

### Branch Protection (Recommended)
1. Go to repository → Settings → Branches
2. Add protection rule for `main` branch:
   - Require pull request reviews
   - Require status checks to pass
   - Restrict pushes to main branch

## 📁 Recommended Repository Structure
```
rcca-management-system/
├── 📄 README.md                 # Main documentation
├── 📄 DEPLOYMENT.md             # Deployment guide
├── 📄 CONTRIBUTING.md           # Contribution guidelines
├── 📄 .gitignore               # Git ignore rules
├── 📄 package.json             # Root dependencies
├── 📁 .github/                 # GitHub workflows (optional)
│   └── 📁 workflows/
│       └── 📄 ci.yml
├── 📁 backend/                 # Backend API
│   ├── 📄 .env.example         # Environment template
│   ├── 📄 package.json
│   └── 📁 src/...
└── 📁 project/                 # Frontend app
    ├── 📄 package.json
    └── 📁 src/...
```

## 🏷️ Repository Configuration

### Add Repository Topics
In your GitHub repository settings, add these topics:
- `rcca`
- `manufacturing`
- `quality-control`
- `react`
- `nodejs`
- `mongodb`
- `typescript`
- `express`
- `manufacturing-operations`

### Create Repository Description
```
🏭 Root Cause Corrective Action (RCCA) Management Platform for Manufacturing Operations. Built with React, TypeScript, Node.js, and MongoDB. Features include RCCA form management, team collaboration, dashboard analytics, and AI-powered assistance.
```

### Set Up Repository Website
Add your deployment URL as the repository website link.

## 👥 Team Collaboration Setup

### Add Collaborators
1. Repository → Settings → Manage access
2. Click "Invite a collaborator"
3. Add team members with appropriate permissions

### Set Up Issues Template
Create `.github/ISSUE_TEMPLATE/` with templates for:
- Bug reports
- Feature requests
- Enhancement proposals

### Set Up Pull Request Template
Create `.github/pull_request_template.md`:
```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Tests pass locally
- [ ] Manual testing completed
- [ ] No new warnings/errors

## Screenshots (if applicable)

## Checklist
- [ ] Code follows project style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
```

## 🔒 Security Best Practices

### Repository Security
- Enable security alerts
- Set up Dependabot for dependency updates
- Use secrets for sensitive data in GitHub Actions
- Regular security audits (`npm audit`)

### Access Control
- Use principle of least privilege
- Regular review of collaborator access
- Enable two-factor authentication
- Use deploy keys for production

## 📊 Project Management

### GitHub Features to Use
- **Issues**: Track bugs and feature requests
- **Projects**: Organize development workflow
- **Wiki**: Additional documentation
- **Releases**: Version management
- **Actions**: CI/CD automation

### Recommended Labels
Create labels for:
- `bug` - Something isn't working
- `enhancement` - New feature or request
- `documentation` - Improvements or additions to docs
- `good first issue` - Good for newcomers
- `help wanted` - Extra attention is needed
- `priority: high` - High priority items

## 🚀 Next Steps After Upload

1. **Test the setup** - Have a team member clone and set up
2. **Set up CI/CD** - Automate testing and deployment
3. **Create project documentation** - Use GitHub Wiki
4. **Set up monitoring** - Track repository activity
5. **Plan releases** - Use semantic versioning

## 📞 Support

If you encounter issues during setup:
1. Check the troubleshooting section in README.md
2. Create an issue in your repository
3. Review GitHub's documentation
4. Contact your team lead

---

**Ready to collaborate!** 🎉 Your RCCA Management System is now properly set up for team development and deployment.
