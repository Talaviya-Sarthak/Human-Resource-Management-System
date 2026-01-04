# Dayflow HR Suite - Backend API

Backend API for Dayflow HR Suite with support for MS SQL Server and MySQL databases.

## Features

- ✅ **Dual Database Support**: MS SQL Server and MySQL
- ✅ **JWT Authentication**: Secure token-based authentication
- ✅ **Role-Based Access Control**: Admin, HR, and Employee roles
- ✅ **RESTful API**: Clean and organized API endpoints
- ✅ **TypeScript**: Full type safety
- ✅ **Database Migrations**: Automated schema management
- ✅ **Data Seeding**: Initial data setup

## Prerequisites

- Node.js (v18 or higher)
- MS SQL Server or MySQL database
- npm or yarn

## Installation

```bash
# Install dependencies
npm install
```

## Configuration

1. Copy `.env.example` to `.env` (create it manually)
2. Configure your database connection:

### For MS SQL Server:
```env
DB_TYPE=mssql
MSSQL_SERVER=DESKTOPITCDJAGO\SQLEXPRESS
MSSQL_DATABASE=DayflowHR
MSSQL_AUTH_TYPE=windows
MSSQL_ENCRYPT=true
MSSQL_TRUST_CERTIFICATE=true
```

### For MySQL:
```env
DB_TYPE=mysql
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_DATABASE=dayflow_hr
MYSQL_USER=root
MYSQL_PASSWORD=your_password
```

### JWT Configuration:
```env
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
```

### Server Configuration:
```env
PORT=3000
FRONTEND_URL=http://localhost:8080
```

## Database Setup

### Step 1: Create Database

**MS SQL Server:**
```sql
CREATE DATABASE DayflowHR;
```

**MySQL:**
```sql
CREATE DATABASE dayflow_hr;
```

### Step 2: Run Migrations

```bash
npm run migrate
```

This will create all necessary tables in your database.

### Step 3: Seed Initial Data

```bash
npm run seed
```

This will create demo users:
- Admin: `admin@dayflow.com` / `demo123`
- HR: `hr@dayflow.com` / `demo123`
- Employee: `employee@dayflow.com` / `demo123`

## Running the Server

### Development Mode:
```bash
npm run dev
```

### Production Mode:
```bash
npm run build
npm start
```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/me` - Get current user (protected)

### Employees
- `GET /api/employees` - Get all employees (protected)
- `GET /api/employees/:id` - Get employee by ID (protected)
- `POST /api/employees` - Create employee (admin/hr only)

### Attendance
- `GET /api/attendance` - Get attendance records (protected)
- `POST /api/attendance/checkin` - Check in (protected)
- `POST /api/attendance/checkout` - Check out (protected)

### Leave
- `GET /api/leave` - Get leave requests (protected)
- `POST /api/leave` - Create leave request (protected)
- `PUT /api/leave/:id` - Update leave request (admin/hr only)
- `GET /api/leave/balance` - Get leave balance (protected)

### Payroll
- `GET /api/payroll` - Get payroll records (protected)
- `POST /api/payroll` - Create payroll record (admin/hr only)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics (protected)

## Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

## Database Schema

The database includes the following tables:
- `Users` - Employee/user information
- `AttendanceRecords` - Attendance tracking
- `LeaveRequests` - Leave applications
- `LeaveBalances` - Leave balance tracking
- `PayrollRecords` - Payroll information

## Project Structure

```
Backend/
├── src/
│   ├── controllers/      # Request handlers
│   ├── database/         # Database connection and migrations
│   ├── middleware/       # Express middleware
│   ├── routes/           # API routes
│   └── server.ts         # Main server file
├── package.json
└── tsconfig.json
```

## Troubleshooting

### Database Connection Issues

1. **MS SQL Server**: Ensure SQL Server is running and accessible
2. **Windows Authentication**: Make sure your Windows user has database access
3. **MySQL**: Verify credentials and database exists
4. **Firewall**: Check if database port is accessible

### Migration Errors

- Ensure database exists before running migrations
- Check database user permissions
- For MS SQL Server, ensure you're using the correct server name format

## License

Proprietary - All rights reserved

