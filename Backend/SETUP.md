# Backend Setup Guide

Complete guide to set up the Dayflow HR Suite Backend with database connection.

## Prerequisites

1. **Node.js** (v18 or higher)
2. **Database** - Choose one:
   - MS SQL Server (Express or Full)
   - MySQL (5.7+ or 8.0+)

## Step 1: Install Dependencies

```bash
cd Backend
npm install
```

## Step 2: Database Setup

### Option A: MS SQL Server

1. **Install SQL Server** (if not already installed)
   - Download SQL Server Express: https://www.microsoft.com/sql-server/sql-server-downloads

2. **Create Database**
   - Open SQL Server Management Studio (SSMS)
   - Connect to your server (e.g., `DESKTOPITCDJAGO\SQLEXPRESS`)
   - Right-click "Databases" → "New Database"
   - Name: `DayflowHR`
   - Click OK

3. **Configure .env file**
   ```env
   DB_TYPE=mssql
   MSSQL_SERVER=DESKTOPITCDJAGO\SQLEXPRESS
   MSSQL_DATABASE=DayflowHR
   MSSQL_AUTH_TYPE=windows
   MSSQL_ENCRYPT=true
   MSSQL_TRUST_CERTIFICATE=true
   ```

   **For SQL Authentication:**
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

### Option B: MySQL

1. **Install MySQL** (if not already installed)
   - Download: https://dev.mysql.com/downloads/mysql/

2. **Create Database**
   ```sql
   CREATE DATABASE dayflow_hr;
   ```

3. **Configure .env file**
   ```env
   DB_TYPE=mysql
   MYSQL_HOST=localhost
   MYSQL_PORT=3306
   MYSQL_DATABASE=dayflow_hr
   MYSQL_USER=root
   MYSQL_PASSWORD=your_password
   ```

## Step 3: Create .env File

Create a `.env` file in the `Backend` folder with the following content:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
# Choose: 'mssql' or 'mysql'
DB_TYPE=mssql

# MS SQL Server Configuration
MSSQL_SERVER=DESKTOPITCDJAGO\SQLEXPRESS
MSSQL_DATABASE=DayflowHR
MSSQL_USER=
MSSQL_PASSWORD=
MSSQL_AUTH_TYPE=windows
MSSQL_ENCRYPT=true
MSSQL_TRUST_CERTIFICATE=true
MSSQL_PORT=1433

# MySQL Configuration (if using MySQL)
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=dayflow_hr
MYSQL_USER=root
MYSQL_PASSWORD=

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
JWT_EXPIRES_IN=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:8080

# Frontend URL
FRONTEND_URL=http://localhost:8080
```

**Important:** 
- Replace `DESKTOPITCDJAGO\SQLEXPRESS` with your actual SQL Server instance name
- Change `JWT_SECRET` to a strong random string (at least 32 characters)
- Update database credentials as needed

## Step 4: Run Database Migrations

This will create all necessary tables:

```bash
npm run migrate
```

**Expected Output:**
```
🔄 Running database migrations...
✅ Executed migration statement
✅ All migrations completed successfully!
```

## Step 5: Seed Initial Data

This will create demo users:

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

## Step 6: Start the Server

### Development Mode:
```bash
npm run dev
```

### Production Mode:
```bash
npm run build
npm start
```

**Expected Output:**
```
✅ Connected to MS SQL Server (or MySQL)
🚀 Server running on http://localhost:3000
📊 Health check: http://localhost:3000/health
🔗 Frontend URL: http://localhost:8080
```

## Step 7: Test the API

### Health Check:
```bash
curl http://localhost:3000/health
```

### Login Test:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@dayflow.com","password":"demo123"}'
```

## Troubleshooting

### Database Connection Issues

**MS SQL Server:**
1. Ensure SQL Server is running
2. Check SQL Server Browser service is running
3. Verify server name format: `COMPUTERNAME\INSTANCENAME`
4. For Windows Authentication, ensure your Windows user has database access
5. Check firewall settings (port 1433)

**MySQL:**
1. Ensure MySQL service is running
2. Verify credentials
3. Check if database exists
4. Verify user has proper permissions
5. Check firewall settings (port 3306)

### Migration Errors

- **"Database does not exist"**: Create the database first
- **"Permission denied"**: Grant proper permissions to database user
- **"Table already exists"**: Tables may already exist, this is OK

### Connection String Format

**MS SQL Server:**
- Windows Auth: `DESKTOPITCDJAGO\SQLEXPRESS`
- SQL Auth: `server=DESKTOPITCDJAGO\SQLEXPRESS;user=username;password=password`

**MySQL:**
- Standard: `localhost:3306`

## Next Steps

1. Update Frontend `.env` to point to backend API
2. Test all API endpoints
3. Configure production environment variables
4. Set up proper JWT secret for production

## Production Checklist

- [ ] Change JWT_SECRET to a strong random value
- [ ] Set NODE_ENV=production
- [ ] Configure proper CORS origins
- [ ] Set up database backups
- [ ] Configure SSL/TLS for database connections
- [ ] Set up logging and monitoring
- [ ] Configure rate limiting
- [ ] Set up error tracking

## Support

For issues, check:
1. Database connection logs
2. Server console output
3. Network connectivity
4. Database service status

