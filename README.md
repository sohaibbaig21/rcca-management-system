# RCCA Management System 🏭

A comprehensive **Root Cause Corrective Action (RCCA)** management platform designed for manufacturing operations. This full-stack application helps teams systematically identify, analyze, and resolve production issues while maintaining detailed documentation and tracking progress.

## 🌟 Features

### Core Functionality
- **RCCA Form Management**: Create, edit, and track detailed root cause corrective action reports
- **Dashboard Analytics**: Visual insights with charts and statistics for RCCA trends
- **Team Collaboration**: Assign team members and track progress across departments
- **Document Management**: Upload and manage before/after images and supporting documents
- **Status Tracking**: Monitor RCCA progress from creation to completion
- **Export Capabilities**: Generate PDF reports and Excel exports

### User Management
- **Role-based Access**: Admin and user roles with appropriate permissions
- **Authentication System**: Secure login with user management
- **Team Assignment**: Assign RCCAs to specific team members and departments

### AI-Powered Assistant
- **Chatbot Integration**: Built-in AI assistant powered by Google Gemini API
- **Smart Suggestions**: Get help with root cause analysis and corrective actions

### Data Visualization
- **Interactive Charts**: View RCCA data through multiple chart types
- **Filtering & Search**: Advanced filtering by department, status, priority, and more
- **Trend Analysis**: Identify patterns and improvement opportunities

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for responsive styling
- **Chart.js** with React Chart.js 2 for data visualization
- **Lucide React** for modern icons
- **React Router** for navigation

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **CORS** for cross-origin requests
- **Body Parser** for request parsing

### External Services
- **Google Gemini API** for AI chatbot functionality
- **EmailJS** for email notifications

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v16.0.0 or higher)
- **npm** (v7.0.0 or higher)
- **MongoDB** (v4.4 or higher)
- **Git**

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd project-bolt-sb1-rjke9urt
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Edit .env with your configuration (see Environment Variables section below)

# Start MongoDB service (if running locally)
# On Windows: net start MongoDB
# On macOS: brew services start mongodb-community
# On Linux: sudo systemctl start mongod

# Start the backend server
npm run dev
```

### 3. Frontend Setup
```bash
# Navigate to frontend directory (from project root)
cd project

# Install dependencies
npm install

# Start the development server
npm run dev
```

### 4. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000

## 🔧 Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
# Database Configuration
MONGODB_URI=mongodb://localhost:27017/rcca_db

# Server Configuration
PORT=5000

# Google Gemini API (for chatbot functionality)
GEMINI_API_KEY=your_gemini_api_key_here

# Email Configuration (for notifications)
EMAILJS_SERVICE_ID=your_emailjs_service_id
EMAILJS_TEMPLATE_ID=your_emailjs_template_id
EMAILJS_USER_ID=your_emailjs_user_id
```

### Getting API Keys

1. **Google Gemini API**:
   - Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Create a new API key
   - Add it to your `.env` file

2. **EmailJS** (Optional):
   - Sign up at [EmailJS](https://www.emailjs.com/)
   - Create a service and template
   - Get your Service ID, Template ID, and User ID

## 📚 Project Structure

```
project-bolt-sb1-rjke9urt/
├── backend/                 # Backend Node.js application
│   ├── models/             # MongoDB data models
│   │   ├── User.js
│   │   ├── RCCA.js
│   │   ├── PendingRCCA.js
│   │   └── Notification.js
│   ├── routes/             # API route handlers
│   │   ├── auth.js
│   │   ├── rcca.js
│   │   ├── users.js
│   │   └── gemini.js
│   ├── server.js           # Main server file
│   ├── package.json
│   └── various utility scripts
├── project/                # Frontend React application
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── Dashboard.tsx
│   │   │   ├── RCCAForm.tsx
│   │   │   ├── RCCAList.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   └── ...
│   │   ├── services/       # API service functions
│   │   ├── types/          # TypeScript type definitions
│   │   └── App.tsx
│   ├── package.json
│   └── vite.config.ts
├── .gitignore
└── README.md
```

## 🎯 Usage Guide

### Getting Started
1. **First Run**: The application will show an introduction screen explaining the RCCA system
2. **Login**: Use the default credentials or contact your administrator
3. **Create RCCA**: Click "Create New RCCA" to start documenting an issue
4. **Fill Form**: Complete all sections of the RCCA form systematically
5. **Track Progress**: Use the dashboard to monitor all RCCAs and their status

### RCCA Form Sections
1. **Describe the Situation**: Document the problem details
2. **Form the Team**: Assign team members and champions
3. **Immediate Actions**: Record immediate corrective measures
4. **Root Cause Analysis**: Perform systematic analysis
5. **Preventive Actions**: Define long-term prevention measures
6. **Verification**: Validate effectiveness of actions

### Dashboard Features
- **Summary Cards**: Quick overview of total, pending, and completed RCCAs
- **Charts**: Visual representation of data by department, status, and trends
- **Recent Activity**: Latest RCCA updates and activities
- **Quick Actions**: Fast access to common operations

## 🚢 Deployment

### Production Build

#### Frontend
```bash
cd project
npm run build
```

#### Backend
```bash
cd backend
npm start
```

### Deployment Considerations
- Set up MongoDB Atlas for cloud database
- Configure environment variables for production
- Use a process manager like PM2 for the backend
- Serve the frontend build through a web server like Nginx
- Implement proper SSL certificates
- Set up monitoring and logging

## 📝 Scripts

### Backend Scripts
```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
```

### Frontend Scripts
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**:
   - Ensure MongoDB is running
   - Check the connection string in `.env`
   - Verify MongoDB service is started

2. **Port Already in Use**:
   - Change the PORT in backend `.env` file
   - Kill the process using the port: `npx kill-port 5000`

3. **API Key Errors**:
   - Verify your Gemini API key is correct
   - Check if the API key has proper permissions

4. **Build Errors**:
   - Clear node_modules and reinstall: `rm -rf node_modules && npm install`
   - Check for TypeScript errors: `npm run lint`

### Development Tips
- Use `npm run dev` for both frontend and backend during development
- Monitor the browser console for frontend errors
- Check backend logs for API errors
- Use MongoDB Compass for database visualization

## 📄 License

This project is licensed under the ISC License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with modern web technologies for optimal performance
- Designed for manufacturing and operations teams
- Inspired by lean manufacturing principles and continuous improvement methodologies

## 📞 Support

For support and questions:
- Create an issue in the GitHub repository
- Contact the development team
- Check the troubleshooting section above

---

**Happy RCCA Management!** 🎉