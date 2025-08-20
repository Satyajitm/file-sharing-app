File Sharing Application

A secure file sharing application built with Node.js, React, and MongoDB. Users can upload files, share them with unique 6-digit access codes, and download files with proper authentication.

Features

- User Authentication: Register and login with username/password
- File Upload: Drag & drop or click to upload files (max 10MB)
- Unique Access Codes: Each uploaded file gets a unique 6-digit access code
- Secure Downloads: Files can only be downloaded with the correct access code
- File Management: View, delete, and manage uploaded files
- Download Tracking: Track how many times each file has been downloaded
- Modern UI: Beautiful, responsive interface built with React

Tech Stack

Backend
- Node.js - Runtime environment
- Express.js - Web framework
- MongoDB - Database
- Mongoose - ODM for MongoDB
- JWT - Authentication
- Multer - File upload handling
- bcryptjs - Password hashing
- Helmet - Security middleware
- CORS - Cross-origin resource sharing

Frontend
- React - UI library
- React Router - Client-side routing
- Axios - HTTP client
- React Dropzone - File upload interface
- React Hot Toast - Notifications
- Lucide React - Icons

Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

Installation

1. Install backend dependencies
   npm install

2. Install frontend dependencies
   cd client
   npm install
   cd ..

3. Set up environment variables
   cp env.example .env
   
   Edit the .env file with your configuration:
   MONGODB_URI=mongodb://localhost:27017/file-sharing-app
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   PORT=5000
   MAX_FILE_SIZE=10485760
   UPLOAD_PATH=./uploads

4. Start MongoDB
   Make sure MongoDB is running on your system. If you're using MongoDB locally:
   mongod

Running the Application

Development Mode

1. Start the backend server
   npm run dev
   The server will start on http://localhost:5000

2. Start the frontend development server
   npm run client
   The React app will start on http://localhost:3000

3. Or run both simultaneously
   npm run dev-full

Production Mode

1. Build the frontend
   npm run build

2. Start the production server
   npm start

API Endpoints

Authentication
- POST /api/auth/register - Register a new user
- POST /api/auth/login - Login user
- GET /api/auth/me - Get current user info

Files
- POST /api/files/upload - Upload a file (requires auth)
- GET /api/files/my-files - Get user's files (requires auth)
- DELETE /api/files/:fileId - Delete a file (requires auth)
- POST /api/files/download/:accessCode - Download file with access code
- GET /api/files/info/:accessCode - Get file info by access code

Usage Guide

For File Owners

1. Register/Login: Create an account or sign in
2. Upload Files: 
   - Go to the dashboard
   - Drag & drop files or click to select
   - Each file gets a unique 6-digit access code
3. Share Files: 
   - Copy the access code from your file list
   - Share the download URL and access code with others
4. Manage Files: 
   - View all your uploaded files
   - Delete files you no longer need
   - Track download counts

For File Recipients

1. Access Download Page: Use the shared download URL
2. Enter Access Code: Input the 6-digit code provided by the file owner
3. Download File: Click download to get the file



File Upload Settings

- Maximum file size: 10MB (configurable)
- Supported file types: All (configurable in multer settings)
- Storage: Local filesystem (can be extended to cloud storage)
