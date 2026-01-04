import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { executeQuery } from '../database/connection.js';
import { getDatabaseConfig } from '../database/config.js';

export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const config = getDatabaseConfig();
    let user;

    if (config.type === 'mssql') {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = @email AND IsActive = 1',
        { email }
      );
      user = users[0];
    } else {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = ? AND IsActive = 1',
        { email }
      );
      user = users[0];
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isValidPassword = await bcrypt.compare(password, user.PasswordHash);

    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Remove password hash from response
    const { PasswordHash, ...userWithoutPassword } = user;

    res.json({
      success: true,
      user: {
        id: userWithoutPassword.Id.toString(),
        email: userWithoutPassword.Email,
        employeeId: userWithoutPassword.EmployeeId,
        firstName: userWithoutPassword.FirstName,
        lastName: userWithoutPassword.LastName,
        role: userWithoutPassword.Role,
        department: userWithoutPassword.Department,
        position: userWithoutPassword.Position,
        joinDate: userWithoutPassword.JoinDate,
        phone: userWithoutPassword.Phone,
        address: userWithoutPassword.Address,
        avatar: userWithoutPassword.Avatar,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const signup = async (req: Request, res: Response) => {
  try {
    const { employeeId, email, password, firstName, lastName, role } = req.body;

    if (!employeeId || !email || !password || !firstName || !lastName || !role) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user already exists
    const config = getDatabaseConfig();
    let existingUser;

    if (config.type === 'mssql') {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = @email OR EmployeeId = @employeeId',
        { email, employeeId }
      );
      existingUser = users[0];
    } else {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = ? OR EmployeeId = ?',
        { email, employeeId }
      );
      existingUser = users[0];
    }

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (config.type === 'mssql') {
      await executeQuery(
        `INSERT INTO Users (Email, EmployeeId, PasswordHash, FirstName, LastName, Role, Department, Position, JoinDate)
         VALUES (@email, @employeeId, @passwordHash, @firstName, @lastName, @role, 'Unassigned', 'New Employee', GETDATE())`,
        { email, employeeId, passwordHash: hashedPassword, firstName, lastName, role }
      );
    } else {
      await executeQuery(
        `INSERT INTO Users (Email, EmployeeId, PasswordHash, FirstName, LastName, Role, Department, Position, JoinDate)
         VALUES (?, ?, ?, ?, ?, ?, 'Unassigned', 'New Employee', CURDATE())`,
        { email, employeeId, passwordHash: hashedPassword, firstName, lastName, role }
      );
    }

    // Get the created user
    let newUser;
    if (config.type === 'mssql') {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = @email',
        { email }
      );
      newUser = users[0];
    } else {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = ?',
        { email }
      );
      newUser = users[0];
    }

    const { PasswordHash, ...userWithoutPassword } = newUser;

    res.status(201).json({
      success: true,
      user: {
        id: userWithoutPassword.Id.toString(),
        email: userWithoutPassword.Email,
        employeeId: userWithoutPassword.EmployeeId,
        firstName: userWithoutPassword.FirstName,
        lastName: userWithoutPassword.LastName,
        role: userWithoutPassword.Role,
        department: userWithoutPassword.Department,
        position: userWithoutPassword.Position,
        joinDate: userWithoutPassword.JoinDate,
        phone: userWithoutPassword.Phone,
        address: userWithoutPassword.Address,
        avatar: userWithoutPassword.Avatar,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const config = getDatabaseConfig();
    let user;

    if (config.type === 'mssql') {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = @email AND IsActive = 1',
        { email }
      );
      user = users[0];
    } else {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = ? AND IsActive = 1',
        { email }
      );
      user = users[0];
    }

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { PasswordHash, ...userWithoutPassword } = user;

    res.json({
      id: userWithoutPassword.Id.toString(),
      email: userWithoutPassword.Email,
      employeeId: userWithoutPassword.EmployeeId,
      firstName: userWithoutPassword.FirstName,
      lastName: userWithoutPassword.LastName,
      role: userWithoutPassword.Role,
      department: userWithoutPassword.Department,
      position: userWithoutPassword.Position,
      joinDate: userWithoutPassword.JoinDate,
      phone: userWithoutPassword.Phone,
      address: userWithoutPassword.Address,
      avatar: userWithoutPassword.Avatar,
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

