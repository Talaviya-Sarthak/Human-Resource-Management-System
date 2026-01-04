import bcrypt from 'bcryptjs';
import { connectDatabase, executeQuery } from '../connection.js';
import { getDatabaseConfig } from '../config.js';

async function seedDatabase() {
  try {
    await connectDatabase();
    const config = getDatabaseConfig();

    console.log('🌱 Seeding database...');

    // Hash password for demo users
    const hashedPassword = await bcrypt.hash('demo123', 10);

    if (config.type === 'mssql') {
      // Check if users already exist
      const existingUsers = await executeQuery('SELECT COUNT(*) as count FROM Users');
      
      if (existingUsers[0].count > 0) {
        console.log('⚠️  Database already seeded. Skipping...');
        process.exit(0);
      }

      // Insert demo users
      await executeQuery(`
        INSERT INTO Users (Email, EmployeeId, PasswordHash, FirstName, LastName, Role, Department, Position, JoinDate, Phone, Address)
        VALUES
        ('admin@dayflow.com', 'EMP001', @hashedPassword, 'Sarah', 'Johnson', 'admin', 'Human Resources', 'HR Director', '2020-01-15', '+1 234 567 8900', '123 Main Street, New York, NY 10001'),
        ('hr@dayflow.com', 'EMP002', @hashedPassword, 'Michael', 'Chen', 'hr', 'Human Resources', 'HR Manager', '2021-03-20', '+1 234 567 8901', '456 Oak Avenue, New York, NY 10002'),
        ('employee@dayflow.com', 'EMP003', @hashedPassword, 'Emily', 'Davis', 'employee', 'Engineering', 'Software Engineer', '2022-06-01', '+1 234 567 8902', '789 Pine Road, New York, NY 10003')
      `, { hashedPassword });

      // Insert leave balances
      await executeQuery(`
        INSERT INTO LeaveBalances (EmployeeId, Annual, Sick, Personal, AnnualUsed, SickUsed, PersonalUsed, Year)
        SELECT Id, 20, 10, 5, 5, 2, 1, 2024 FROM Users WHERE Role = 'employee'
      `);

      console.log('✅ Database seeded successfully!');
    } else {
      // MySQL seeding
      const existingUsers = await executeQuery('SELECT COUNT(*) as count FROM Users');
      
      if (existingUsers[0].count > 0) {
        console.log('⚠️  Database already seeded. Skipping...');
        process.exit(0);
      }

      await executeQuery(`
        INSERT INTO Users (Email, EmployeeId, PasswordHash, FirstName, LastName, Role, Department, Position, JoinDate, Phone, Address)
        VALUES
        ('admin@dayflow.com', 'EMP001', @hashedPassword, 'Sarah', 'Johnson', 'admin', 'Human Resources', 'HR Director', '2020-01-15', '+1 234 567 8900', '123 Main Street, New York, NY 10001'),
        ('hr@dayflow.com', 'EMP002', @hashedPassword, 'Michael', 'Chen', 'hr', 'Human Resources', 'HR Manager', '2021-03-20', '+1 234 567 8901', '456 Oak Avenue, New York, NY 10002'),
        ('employee@dayflow.com', 'EMP003', @hashedPassword, 'Emily', 'Davis', 'employee', 'Engineering', 'Software Engineer', '2022-06-01', '+1 234 567 8902', '789 Pine Road, New York, NY 10003')
      `, { hashedPassword });

      await executeQuery(`
        INSERT INTO LeaveBalances (EmployeeId, Annual, Sick, Personal, AnnualUsed, SickUsed, PersonalUsed, Year)
        SELECT Id, 20, 10, 5, 5, 2, 1, 2024 FROM Users WHERE Role = 'employee'
      `);

      console.log('✅ Database seeded successfully!');
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();

