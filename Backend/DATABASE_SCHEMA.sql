-- =============================================
-- Dayflow HR Suite - Database Schema
-- MS SQL Server - Windows Authentication
-- =============================================

USE DayflowHR;
GO

-- =============================================
-- Table: Users
-- Description: Stores employee/user information
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Users]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[Users] (
        [Id] INT IDENTITY(1,1) PRIMARY KEY,
        [Email] NVARCHAR(255) NOT NULL UNIQUE,
        [EmployeeId] NVARCHAR(50) NOT NULL UNIQUE,
        [PasswordHash] NVARCHAR(255) NOT NULL,
        [FirstName] NVARCHAR(100) NOT NULL,
        [LastName] NVARCHAR(100) NOT NULL,
        [Role] NVARCHAR(20) NOT NULL CHECK ([Role] IN ('admin', 'hr', 'employee')),
        [Department] NVARCHAR(100) NULL,
        [Position] NVARCHAR(100) NULL,
        [JoinDate] DATE NOT NULL DEFAULT GETDATE(),
        [Phone] NVARCHAR(20) NULL,
        [Address] NVARCHAR(500) NULL,
        [Avatar] NVARCHAR(500) NULL,
        [IsActive] BIT NOT NULL DEFAULT 1,
        [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE()
    );

    CREATE INDEX [IX_Users_Email] ON [dbo].[Users]([Email]);
    CREATE INDEX [IX_Users_EmployeeId] ON [dbo].[Users]([EmployeeId]);
    CREATE INDEX [IX_Users_Role] ON [dbo].[Users]([Role]);
    CREATE INDEX [IX_Users_IsActive] ON [dbo].[Users]([IsActive]);
END
GO

-- =============================================
-- Table: AttendanceRecords
-- Description: Tracks employee attendance (check-in/check-out)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[AttendanceRecords]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[AttendanceRecords] (
        [Id] INT IDENTITY(1,1) PRIMARY KEY,
        [EmployeeId] INT NOT NULL,
        [Date] DATE NOT NULL,
        [CheckIn] TIME NULL,
        [CheckOut] TIME NULL,
        [Status] NVARCHAR(20) NOT NULL DEFAULT 'present' CHECK ([Status] IN ('present', 'absent', 'leave', 'half-day')),
        [WorkHours] DECIMAL(5,2) NULL,
        [Notes] NVARCHAR(500) NULL,
        [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        FOREIGN KEY ([EmployeeId]) REFERENCES [dbo].[Users]([Id]) ON DELETE CASCADE
    );

    CREATE INDEX [IX_AttendanceRecords_EmployeeId] ON [dbo].[AttendanceRecords]([EmployeeId]);
    CREATE INDEX [IX_AttendanceRecords_Date] ON [dbo].[AttendanceRecords]([Date]);
    CREATE UNIQUE INDEX [IX_AttendanceRecords_EmployeeId_Date] ON [dbo].[AttendanceRecords]([EmployeeId], [Date]);
END
GO

-- =============================================
-- Table: LeaveRequests
-- Description: Stores employee leave applications
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[LeaveRequests]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[LeaveRequests] (
        [Id] INT IDENTITY(1,1) PRIMARY KEY,
        [EmployeeId] INT NOT NULL,
        [LeaveType] NVARCHAR(50) NOT NULL CHECK ([LeaveType] IN ('annual', 'sick', 'personal', 'maternity', 'paternity', 'unpaid')),
        [StartDate] DATE NOT NULL,
        [EndDate] DATE NOT NULL,
        [Days] INT NOT NULL,
        [Reason] NVARCHAR(1000) NOT NULL,
        [Status] NVARCHAR(20) NOT NULL DEFAULT 'pending' CHECK ([Status] IN ('pending', 'approved', 'rejected', 'cancelled')),
        [AppliedOn] DATETIME NOT NULL DEFAULT GETDATE(),
        [ReviewedBy] INT NULL,
        [ReviewedOn] DATETIME NULL,
        [Comments] NVARCHAR(1000) NULL,
        [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        FOREIGN KEY ([EmployeeId]) REFERENCES [dbo].[Users]([Id]) ON DELETE CASCADE,
        FOREIGN KEY ([ReviewedBy]) REFERENCES [dbo].[Users]([Id]) ON DELETE NO ACTION
    );

    CREATE INDEX [IX_LeaveRequests_EmployeeId] ON [dbo].[LeaveRequests]([EmployeeId]);
    CREATE INDEX [IX_LeaveRequests_Status] ON [dbo].[LeaveRequests]([Status]);
    CREATE INDEX [IX_LeaveRequests_StartDate] ON [dbo].[LeaveRequests]([StartDate]);
    CREATE INDEX [IX_LeaveRequests_EndDate] ON [dbo].[LeaveRequests]([EndDate]);
END
GO

-- =============================================
-- Table: LeaveBalances
-- Description: Tracks employee leave balances by year
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[LeaveBalances]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[LeaveBalances] (
        [Id] INT IDENTITY(1,1) PRIMARY KEY,
        [EmployeeId] INT NOT NULL,
        [Year] INT NOT NULL,
        [Annual] INT NOT NULL DEFAULT 20,
        [Sick] INT NOT NULL DEFAULT 10,
        [Personal] INT NOT NULL DEFAULT 5,
        [AnnualUsed] INT NOT NULL DEFAULT 0,
        [SickUsed] INT NOT NULL DEFAULT 0,
        [PersonalUsed] INT NOT NULL DEFAULT 0,
        [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        FOREIGN KEY ([EmployeeId]) REFERENCES [dbo].[Users]([Id]) ON DELETE CASCADE,
        UNIQUE ([EmployeeId], [Year])
    );

    CREATE INDEX [IX_LeaveBalances_EmployeeId] ON [dbo].[LeaveBalances]([EmployeeId]);
    CREATE INDEX [IX_LeaveBalances_Year] ON [dbo].[LeaveBalances]([Year]);
END
GO

-- =============================================
-- Table: PayrollRecords
-- Description: Stores employee payroll information
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[PayrollRecords]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[PayrollRecords] (
        [Id] INT IDENTITY(1,1) PRIMARY KEY,
        [EmployeeId] INT NOT NULL,
        [Month] NVARCHAR(20) NOT NULL,
        [Year] INT NOT NULL,
        [BasicSalary] DECIMAL(10,2) NOT NULL,
        [Allowances] DECIMAL(10,2) NOT NULL DEFAULT 0,
        [Deductions] DECIMAL(10,2) NOT NULL DEFAULT 0,
        [NetSalary] DECIMAL(10,2) NOT NULL,
        [Status] NVARCHAR(20) NOT NULL DEFAULT 'draft' CHECK ([Status] IN ('draft', 'approved', 'paid', 'cancelled')),
        [PaidOn] DATETIME NULL,
        [CreatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        [UpdatedAt] DATETIME NOT NULL DEFAULT GETDATE(),
        FOREIGN KEY ([EmployeeId]) REFERENCES [dbo].[Users]([Id]) ON DELETE CASCADE
    );

    CREATE INDEX [IX_PayrollRecords_EmployeeId] ON [dbo].[PayrollRecords]([EmployeeId]);
    CREATE INDEX [IX_PayrollRecords_Year] ON [dbo].[PayrollRecords]([Year]);
    CREATE INDEX [IX_PayrollRecords_Month] ON [dbo].[PayrollRecords]([Month]);
    CREATE UNIQUE INDEX [IX_PayrollRecords_EmployeeId_Month_Year] ON [dbo].[PayrollRecords]([EmployeeId], [Month], [Year]);
END
GO

-- =============================================
-- Sample Data (Optional - for testing)
-- =============================================
-- Note: Passwords are hashed with bcrypt
-- Default password for all users: 'demo123'
-- You can use the seeder script: npm run seed

PRINT 'Database schema created successfully!';
GO


