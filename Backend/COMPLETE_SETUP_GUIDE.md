# Complete Setup Guide - Dayflow HR Suite

This guide will help you set up the complete backend with database connection and frontend integration.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Backend Setup](#backend-setup)
3. [Database Configuration](#database-configuration)
4. [Frontend Configuration](#frontend-configuration)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software

1. **Node.js** (v18 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **Database** (Choose one):
   - **MS SQL Server** (Express or Full)
     - Download: https://www.microsoft.com/sql-server/sql-server-downloads
     - Or use existing SQL Server instance
   - **MySQL** (5.7+ or 8.0+)
     - Download: https://dev.mysql.com/downloads/mysql/

3. **Code Editor** (VS Code recommended)

## Backend Setup

### Step 1: Navigate to Backend Folder

```bash
cd Backend
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- Express.js (web framework)
- TypeScript (type safety)
- Database drivers (mssql, mysql2)
- JWT authentication
- And other dependencies

### Step 3: Create Database

#### For MS SQL Server:

1. Open **SQL Server Management Studio (SSMS)**
2. Connect to your server (e.g., `DESKTOPITCDJAGO\SQLEXPRESS`)
3. Right-click "Databases" → "New Database"
4. Database name: `DayflowHR`
5. Click OK

#### For MySQL:

1. Open MySQL Command Line or MySQL Workbench
2. Run:
```sql
CREATE DATABASE dayflow_hr;
```

### Step 4: Create .env File

Create a `.env` file in the `Backend` folder:

**For MS SQL Server (Windows Authentication):**
```env
# Server
PORT=3000
NODE_ENV=development

# Database - MS SQL Server
DB_TYPE=mssql
MSSQL_SERVER=DESKTOPITCDJAGO\SQLEXPRESS
MSSQL_DATABASE=DayflowHR
MSSQL_USER=
MSSQL_PASSWORD=
MSSQL_AUTH_TYPE=windows
MSSQL_ENCRYPT=true
MSSQL_TRUST_CERTIFICATE=true
MSSQL_PORT=1433

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-characters-long
JWT_EXPIRES_IN=7d

# Frontend
FRONTEND_URL=http://localhost:8080
CORS_ORIGIN=http://localhost:8080
```

**For MS SQL Server (SQL Authentication):**
```env
DB_TYPE=mssql
MSSQL_SERVER=DESKTOPITCDJAGO\SQLEXPRESS
MSSQL_DATABASE=DayflowHR
MSSQL_USER=your_username
MSSQL_PASSWORD=your_password
MSSQL_AUTH_TYPE=sql
MSSQL_ENCRYPT=true
MSSQL_TRUST_CERTIFICATE=true
```

**For MySQL:**
```env
# Server
PORT=3000
NODE_ENV=development

# Database - MySQL
DB_TYPE=mysql
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=dayflow_hr
MYSQL_USER=root
MYSQL_PASSWORD=your_password

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-min-32-characters-long
JWT_EXPIRES_IN=7d

# Frontend
FRONTEND_URL=http://localhost:8080
CORS_ORIGIN=http://localhost:8080
```

**Important Notes:**
- Replace `DESKTOPITCDJAGO\SQLEXPRESS` with your actual SQL Server instance name
- Change `JWT_SECRET` to a strong random string (at least 32 characters)
- Update database credentials as needed

### Step 5: Run Database Migrations

This creates all necessary tables:

```bash
npm run migrate
```

**Expected Output:**
```
🔄 Running database migrations...
✅ Executed migration statement
✅ All migrations completed successfully!
```

### Step 6: Seed Initial Data

This creates demo users:

```bash
npm run seed
```

**Expected Output:**
```
🌱 Seeding database...
✅ Database seeded successfully!
```

**Demo Users Created:**
- **Admin**: `admin@dayflow.com` / `demo123`
- **HR Manager**: `hr@dayflow.com` / `demo123`
- **Employee**: `employee@dayflow.com` / `demo123`

### Step 7: Start Backend Server

```bash
npm run dev
```

**Expected Output:**
```
✅ Connected to MS SQL Server (or MySQL)
🚀 Server running on http://localhost:3000
📊 Health check: http://localhost:3000/health
🔗 Frontend URL: http://localhost:8080
```

## Frontend Configuration

### Step 1: Navigate to Frontend Folder

```bash
cd ../Frontend
```

### Step 2: Create .env File

Create a `.env` file in the `Frontend` folder:

```env
VITE_API_URL=http://localhost:3000/api
```

### Step 3: Start Frontend

```bash
npm run dev
```

The frontend will start on `http://localhost:8080`

## Testing

### 1. Test Backend Health

Open browser: http://localhost:3000/health

Should return:
```json
{
  "status": "ok",
  "message": "Dayflow HR Backend API is running"
}
```

### 2. Test Login API

Using curl or Postman:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dayflow.com","password":"demo123"}'
```

Should return:
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "1",
    "email": "admin@dayflow.com",
    "employeeId": "EMP001",
    "firstName": "Sarah",
    "lastName": "Johnson",
    "role": "admin",
    ...
  }
}
```

### 3. Test Frontend Login

1. Open http://localhost:8080
2. Click "Login"
3. Use credentials: `admin@dayflow.com` / `demo123`
4. Should redirect to dashboard

## Troubleshooting

### Database Connection Issues

**MS SQL Server:**
1. ✅ Check SQL Server service is running
   - Open Services (services.msc)
   - Find "SQL Server (SQLEXPRESS)" or your instance
   - Ensure it's "Running"

2. ✅ Verify server name format
   - Format: `COMPUTERNAME\INSTANCENAME`
   - Example: `DESKTOPITCDJAGO\SQLEXPRESS`
   - Check in SSMS connection dialog

3. ✅ Check Windows Authentication
   - Your Windows user needs database access
   - Or use SQL Authentication with username/password

4. ✅ Check firewall
   - Port 1433 should be open
   - Or disable firewall for testing

**MySQL:**
1. ✅ Check MySQL service is running
2. ✅ Verify credentials in .env
3. ✅ Check database exists
4. ✅ Verify user permissions
5. ✅ Check firewall (port 3306)

### Migration Errors

**"Database does not exist"**
- Create database first (see Step 3)

**"Permission denied"**
- Grant proper permissions to database user
- For SQL Server: Add user to db_owner role
- For MySQL: Grant ALL PRIVILEGES

**"Table already exists"**
- This is OK if tables already exist
- Migration will skip existing tables

### API Connection Issues

**"CORS error"**
- Check FRONTEND_URL in backend .env
- Ensure it matches frontend URL (http://localhost:8080)

**"401 Unauthorized"**
- Check JWT token is being sent
- Verify token hasn't expired
- Check JWT_SECRET matches

**"Network error"**
- Ensure backend is running (port 3000)
- Check VITE_API_URL in frontend .env
- Verify no firewall blocking

### Common Issues

**Port already in use:**
```bash
# Find process using port 3000
netstat -ano | findstr :3000
# Kill process (replace PID)
taskkill /PID <PID> /F
```

**Module not found:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**TypeScript errors:**
```bash
# Rebuild
npm run build
```

## Project Structure

```
HRMS-Odoo/
├── Backend/
│   ├── src/
│   │   ├── controllers/     # API controllers
│   │   ├── database/        # DB connection & migrations
│   │   ├── middleware/       # Auth middleware
│   │   ├── routes/          # API routes
│   │   └── server.ts        # Main server file
│   ├── .env                 # Environment variables
│   ├── package.json
│   └── README.md
│
└── Frontend/
    ├── src/
    │   ├── components/      # React components
    │   ├── contexts/        # React contexts
    │   ├── lib/            # Utilities & API client
    │   ├── pages/          # Page components
    │   └── types/          # TypeScript types
    ├── .env                # Frontend env vars
    ├── package.json
    └── vite.config.ts
```

## Next Steps

1. ✅ Backend running on port 3000
2. ✅ Frontend running on port 8080
3. ✅ Database connected and seeded
4. ✅ Can login with demo credentials

**You're all set!** 🎉

## Support

If you encounter issues:
1. Check error messages in console
2. Verify all environment variables
3. Check database connection
4. Review this guide's troubleshooting section

For additional help, check:
- Backend README.md
- Backend SETUP.md
- Backend QUICK_START.md

