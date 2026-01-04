-- =============================================
-- Dayflow HR Suite - Database Schema
-- MySQL Version
-- =============================================

USE dayflow_hr;

-- =============================================
-- Table: Users
-- Description: Stores employee/user information
-- =============================================
CREATE TABLE IF NOT EXISTS `Users` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `Email` VARCHAR(255) NOT NULL UNIQUE,
    `EmployeeId` VARCHAR(50) NOT NULL UNIQUE,
    `PasswordHash` VARCHAR(255) NOT NULL,
    `FirstName` VARCHAR(100) NOT NULL,
    `LastName` VARCHAR(100) NOT NULL,
    `Role` ENUM('admin', 'hr', 'employee') NOT NULL,
    `Department` VARCHAR(100) NULL,
    `Position` VARCHAR(100) NULL,
    `JoinDate` DATE NOT NULL DEFAULT (CURDATE()),
    `Phone` VARCHAR(20) NULL,
    `Address` VARCHAR(500) NULL,
    `Avatar` VARCHAR(500) NULL,
    `IsActive` TINYINT(1) NOT NULL DEFAULT 1,
    `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX `IX_Users_Email` (`Email`),
    INDEX `IX_Users_EmployeeId` (`EmployeeId`),
    INDEX `IX_Users_Role` (`Role`),
    INDEX `IX_Users_IsActive` (`IsActive`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Table: AttendanceRecords
-- Description: Tracks employee attendance (check-in/check-out)
-- =============================================
CREATE TABLE IF NOT EXISTS `AttendanceRecords` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `EmployeeId` INT NOT NULL,
    `Date` DATE NOT NULL,
    `CheckIn` TIME NULL,
    `CheckOut` TIME NULL,
    `Status` ENUM('present', 'absent', 'leave', 'half-day') NOT NULL DEFAULT 'present',
    `WorkHours` DECIMAL(5,2) NULL,
    `Notes` VARCHAR(500) NULL,
    `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`EmployeeId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE,
    INDEX `IX_AttendanceRecords_EmployeeId` (`EmployeeId`),
    INDEX `IX_AttendanceRecords_Date` (`Date`),
    UNIQUE KEY `IX_AttendanceRecords_EmployeeId_Date` (`EmployeeId`, `Date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Table: LeaveRequests
-- Description: Stores employee leave applications
-- =============================================
CREATE TABLE IF NOT EXISTS `LeaveRequests` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `EmployeeId` INT NOT NULL,
    `LeaveType` ENUM('annual', 'sick', 'personal', 'maternity', 'paternity', 'unpaid') NOT NULL,
    `StartDate` DATE NOT NULL,
    `EndDate` DATE NOT NULL,
    `Days` INT NOT NULL,
    `Reason` VARCHAR(1000) NOT NULL,
    `Status` ENUM('pending', 'approved', 'rejected', 'cancelled') NOT NULL DEFAULT 'pending',
    `AppliedOn` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `ReviewedBy` INT NULL,
    `ReviewedOn` DATETIME NULL,
    `Comments` VARCHAR(1000) NULL,
    `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`EmployeeId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE,
    FOREIGN KEY (`ReviewedBy`) REFERENCES `Users`(`Id`) ON DELETE NO ACTION,
    INDEX `IX_LeaveRequests_EmployeeId` (`EmployeeId`),
    INDEX `IX_LeaveRequests_Status` (`Status`),
    INDEX `IX_LeaveRequests_StartDate` (`StartDate`),
    INDEX `IX_LeaveRequests_EndDate` (`EndDate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Table: LeaveBalances
-- Description: Tracks employee leave balances by year
-- =============================================
CREATE TABLE IF NOT EXISTS `LeaveBalances` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `EmployeeId` INT NOT NULL,
    `Year` INT NOT NULL,
    `Annual` INT NOT NULL DEFAULT 20,
    `Sick` INT NOT NULL DEFAULT 10,
    `Personal` INT NOT NULL DEFAULT 5,
    `AnnualUsed` INT NOT NULL DEFAULT 0,
    `SickUsed` INT NOT NULL DEFAULT 0,
    `PersonalUsed` INT NOT NULL DEFAULT 0,
    `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`EmployeeId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE,
    UNIQUE KEY `IX_LeaveBalances_EmployeeId_Year` (`EmployeeId`, `Year`),
    INDEX `IX_LeaveBalances_EmployeeId` (`EmployeeId`),
    INDEX `IX_LeaveBalances_Year` (`Year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Table: PayrollRecords
-- Description: Stores employee payroll information
-- =============================================
CREATE TABLE IF NOT EXISTS `PayrollRecords` (
    `Id` INT AUTO_INCREMENT PRIMARY KEY,
    `EmployeeId` INT NOT NULL,
    `Month` VARCHAR(20) NOT NULL,
    `Year` INT NOT NULL,
    `BasicSalary` DECIMAL(10,2) NOT NULL,
    `Allowances` DECIMAL(10,2) NOT NULL DEFAULT 0,
    `Deductions` DECIMAL(10,2) NOT NULL DEFAULT 0,
    `NetSalary` DECIMAL(10,2) NOT NULL,
    `Status` ENUM('draft', 'approved', 'paid', 'cancelled') NOT NULL DEFAULT 'draft',
    `PaidOn` DATETIME NULL,
    `CreatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `UpdatedAt` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`EmployeeId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE,
    INDEX `IX_PayrollRecords_EmployeeId` (`EmployeeId`),
    INDEX `IX_PayrollRecords_Year` (`Year`),
    INDEX `IX_PayrollRecords_Month` (`Month`),
    UNIQUE KEY `IX_PayrollRecords_EmployeeId_Month_Year` (`EmployeeId`, `Month`, `Year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Sample Data (Optional - for testing)
-- =============================================
-- Note: Passwords are hashed with bcrypt
-- Default password for all users: 'demo123'
-- You can use the seeder script: npm run seed

SELECT 'Database schema created successfully!' AS Message;

