# Deployment Guide 🚀

This guide will help you deploy the RCCA Management System to various platforms.

## 🖥️ Local Development

### Prerequisites
- Node.js 16+ 
- MongoDB 4.4+
- Git

### Quick Start
```bash
# Clone repository
git clone <your-repo-url>
cd project-bolt-sb1-rjke9urt

# Setup backend
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev

# Setup frontend (new terminal)
cd ../project
npm install
npm run dev
```

## ☁️ Cloud Deployment

### MongoDB Atlas Setup
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string
4. Update `MONGODB_URI` in your environment variables

### Backend Deployment Options

#### Option 1: Heroku
```bash
# Install Heroku CLI
npm install -g heroku

# Login and create app
heroku login
heroku create your-rcca-backend

# Set environment variables
heroku config:set MONGODB_URI=your_atlas_connection_string
heroku config:set GEMINI_API_KEY=your_gemini_key
heroku config:set NODE_ENV=production

# Deploy
git subtree push --prefix backend heroku main
```

#### Option 2: Railway
1. Connect your GitHub repository to [Railway](https://railway.app)
2. Select the backend folder as root
3. Set environment variables in Railway dashboard
4. Deploy automatically

#### Option 3: DigitalOcean App Platform
1. Create new app on [DigitalOcean](https://www.digitalocean.com/products/app-platform)
2. Connect GitHub repository
3. Set build command: `cd backend && npm install`
4. Set run command: `npm start`
5. Configure environment variables

### Frontend Deployment Options

#### Option 1: Netlify
```bash
# Build the project
cd project
npm run build

# Deploy to Netlify
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

#### Option 2: Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from frontend directory
cd project
vercel --prod
```

#### Option 3: AWS S3 + CloudFront
1. Build the project: `npm run build`
2. Upload `dist` folder to S3 bucket
3. Configure S3 for static website hosting
4. Set up CloudFront distribution
5. Update API base URL in production build

## 🔧 Environment Configuration

### Production Environment Variables

#### Backend (.env)
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/rcca_db
PORT=5000
GEMINI_API_KEY=your_production_api_key
NODE_ENV=production
```

#### Frontend (Update in src/services/api.ts)
```typescript
const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-domain.com' 
  : 'http://localhost:5000';
```

## 🐳 Docker Deployment

### Dockerfile for Backend
```dockerfile
# backend/Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

### Dockerfile for Frontend
```dockerfile
# project/Dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose
```yaml
# docker-compose.yml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/rcca_db
      - GEMINI_API_KEY=${GEMINI_API_KEY}
    depends_on:
      - mongo

  frontend:
    build: ./project
    ports:
      - "80:80"
    depends_on:
      - backend

  mongo:
    image: mongo:5
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db

volumes:
  mongodb_data:
```

## 🛡️ Security Considerations

### Environment Variables Security
- Never commit `.env` files to version control
- Use different API keys for development and production
- Rotate API keys regularly
- Use environment variable management services

### Database Security
- Enable MongoDB authentication
- Use connection string with credentials
- Implement IP whitelisting
- Regular database backups

### API Security
- Implement rate limiting
- Add CORS configuration
- Use HTTPS in production
- Implement proper authentication

## 📊 Monitoring & Logging

### Application Monitoring
- Set up error tracking (e.g., Sentry)
- Implement health check endpoints
- Monitor API response times
- Track user activities

### Database Monitoring
- Monitor MongoDB performance
- Set up automated backups
- Track connection pool usage
- Monitor disk space

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      - name: Install dependencies
        run: cd backend && npm ci
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "your-rcca-backend"
          heroku_email: "your-email@example.com"
          appdir: "backend"

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      - name: Install and build
        run: cd project && npm ci && npm run build
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v1.2
        with:
          publish-dir: './project/dist'
          production-branch: main
        env:
          NETLIFY_AUTH_TOKEN: ${{secrets.NETLIFY_AUTH_TOKEN}}
          NETLIFY_SITE_ID: ${{secrets.NETLIFY_SITE_ID}}
```

## 🧪 Testing in Production

### Smoke Tests
1. Verify all pages load correctly
2. Test user authentication
3. Check RCCA creation and editing
4. Validate dashboard data display
5. Test chatbot functionality

### Performance Tests
- Monitor page load times
- Check API response times
- Test with realistic data volumes
- Verify mobile responsiveness

## 📝 Post-Deployment Checklist

- [ ] All environment variables configured
- [ ] Database connection established
- [ ] API endpoints responding correctly
- [ ] Frontend assets loading properly
- [ ] Authentication system working
- [ ] Chatbot functionality operational
- [ ] Email notifications configured (if applicable)
- [ ] SSL certificate installed
- [ ] Domain configured correctly
- [ ] Monitoring systems active
- [ ] Backup strategy implemented

## 🆘 Troubleshooting

### Common Deployment Issues

1. **Build Failures**
   - Check Node.js version compatibility
   - Verify all dependencies are in package.json
   - Clear node_modules and reinstall

2. **Database Connection Issues**
   - Verify MongoDB URI format
   - Check network access and IP whitelisting
   - Confirm credentials are correct

3. **API Connectivity Problems**
   - Verify CORS configuration
   - Check API base URL in frontend
   - Confirm backend is accessible

4. **Environment Variable Issues**
   - Ensure all required variables are set
   - Check for typos in variable names
   - Verify proper escaping of special characters

For additional support, refer to the main README.md troubleshooting section.
