# Quick Start Guide

## Prerequisites
- Node.js (v18 or higher)
- MS SQL Server with Windows Authentication enabled

## Step 1: Install Dependencies
```bash
cd Backend
npm install
```

## Step 2: Configure Database (Windows Authentication)

Create a `.env` file in the `Backend` folder:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration - Windows Authentication
DB_TYPE=mssql
MSSQL_SERVER=localhost\SQLEXPRESS
MSSQL_DATABASE=DayflowHR
MSSQL_ENCRYPT=false
MSSQL_TRUST_CERTIFICATE=true

# Frontend URL
FRONTEND_URL=http://localhost:8080
```

**Important:** 
- Do NOT set `MSSQL_USER` or `MSSQL_PASSWORD` - this enables Windows Authentication
- Replace `localhost\SQLEXPRESS` with your SQL Server instance name
- Replace `DayflowHR` with your database name

## Step 3: Start the Backend Server

```bash
npm run dev
```

You should see:
```
✅ Connected to MS SQL Server
🚀 Server running on http://localhost:3000
📊 Health check: http://localhost:3000/health
🔗 Frontend URL: http://localhost:8080
```

## Step 4: Start the Frontend (in a new terminal)

```bash
cd Frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:8080`

## Troubleshooting

### Connection Refused Error
- Make sure the backend server is running on port 3000
- Check that the database connection is successful
- Verify the `.env` file is in the `Backend` folder

### Database Connection Issues
- Ensure SQL Server is running
- Verify Windows Authentication is enabled
- Check that the database exists
- Confirm the server name is correct (use `localhost\SQLEXPRESS` or your instance name)

### Port Already in Use
- Change the `PORT` in `.env` file
- Update `VITE_API_URL` in Frontend if you change the port
