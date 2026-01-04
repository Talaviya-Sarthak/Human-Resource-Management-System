# Database Setup Guide

This guide will help you create all the necessary tables in your database.

## Prerequisites

1. SQL Server Management Studio (SSMS) or MySQL Workbench installed
2. Database created (DayflowHR for MSSQL or dayflow_hr for MySQL)
3. Windows Authentication enabled (for MSSQL) or MySQL credentials ready

## Quick Setup

### For MS SQL Server (Windows Authentication)

1. **Open SQL Server Management Studio (SSMS)**
2. **Connect to your SQL Server instance** (e.g., `localhost\SQLEXPRESS`)
3. **Open the SQL file:**
   - File → Open → File → Select `DATABASE_SCHEMA.sql`
4. **Execute the script:**
   - Press `F5` or click "Execute"
5. **Verify tables were created:**
   ```sql
   USE DayflowHR;
   SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE';
   ```

### For MySQL

1. **Open MySQL Workbench or Command Line**
2. **Connect to your MySQL server**
3. **Select your database:**
   ```sql
   USE dayflow_hr;
   ```
4. **Run the SQL file:**
   ```bash
   mysql -u root -p dayflow_hr < DATABASE_SCHEMA_MYSQL.sql
   ```
   Or copy and paste the contents of `DATABASE_SCHEMA_MYSQL.sql` into MySQL Workbench and execute.

## Database Tables

The schema includes the following tables:

### 1. **Users**
Stores employee/user information
- Primary Key: `Id` (Auto-increment)
- Unique: `Email`, `EmployeeId`
- Roles: `admin`, `hr`, `employee`

### 2. **AttendanceRecords**
Tracks employee attendance (check-in/check-out)
- Foreign Key: `EmployeeId` → `Users.Id`
- Unique: `EmployeeId` + `Date` (one record per employee per day)

### 3. **LeaveRequests**
Stores employee leave applications
- Foreign Key: `EmployeeId` → `Users.Id`
- Foreign Key: `ReviewedBy` → `Users.Id`
- Status: `pending`, `approved`, `rejected`, `cancelled`

### 4. **LeaveBalances**
Tracks employee leave balances by year
- Foreign Key: `EmployeeId` → `Users.Id`
- Unique: `EmployeeId` + `Year` (one balance per employee per year)

### 5. **PayrollRecords**
Stores employee payroll information
- Foreign Key: `EmployeeId` → `Users.Id`
- Unique: `EmployeeId` + `Month` + `Year` (one record per employee per month)

## Seeding Initial Data

After creating the tables, you can seed initial data:

```bash
cd Backend
npm run seed
```

This will create demo users:
- **Admin**: `admin@dayflow.com` / `demo123`
- **HR**: `hr@dayflow.com` / `demo123`
- **Employee**: `employee@dayflow.com` / `demo123`

## Verification Queries

### Check if tables exist:
```sql
-- MSSQL
SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE';

-- MySQL
SHOW TABLES;
```

### Check table structure:
```sql
-- MSSQL
EXEC sp_help 'Users';

-- MySQL
DESCRIBE Users;
```

### Count records:
```sql
SELECT 
    (SELECT COUNT(*) FROM Users) AS Users,
    (SELECT COUNT(*) FROM AttendanceRecords) AS AttendanceRecords,
    (SELECT COUNT(*) FROM LeaveRequests) AS LeaveRequests,
    (SELECT COUNT(*) FROM LeaveBalances) AS LeaveBalances,
    (SELECT COUNT(*) FROM PayrollRecords) AS PayrollRecords;
```

## Troubleshooting

### Error: "Database does not exist"
- Create the database first:
  ```sql
  -- MSSQL
  CREATE DATABASE DayflowHR;
  
  -- MySQL
  CREATE DATABASE dayflow_hr;
  ```

### Error: "Table already exists"
- The script includes `IF NOT EXISTS` checks, so it's safe to run multiple times
- If you need to drop and recreate:
  ```sql
  -- MSSQL
  DROP TABLE IF EXISTS PayrollRecords;
  DROP TABLE IF EXISTS LeaveBalances;
  DROP TABLE IF EXISTS LeaveRequests;
  DROP TABLE IF EXISTS AttendanceRecords;
  DROP TABLE IF EXISTS Users;
  ```

### Error: "Permission denied"
- For MSSQL: Ensure your Windows account has database creation permissions
- For MySQL: Ensure your user has CREATE, ALTER, and DROP privileges

## Next Steps

1. ✅ Tables created
2. ✅ Run seed script: `npm run seed`
3. ✅ Start backend: `npm run dev`
4. ✅ Test connection: Visit `http://localhost:3000/health`

