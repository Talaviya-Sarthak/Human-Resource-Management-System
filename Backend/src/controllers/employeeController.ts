import { Request, Response } from 'express';
import { executeQuery } from '../database/connection.js';
import { getDatabaseConfig } from '../database/config.js';

export const getEmployees = async (req: Request, res: Response) => {
  try {
    const { search, department } = req.query;
    const config = getDatabaseConfig();

    let query = 'SELECT * FROM Users WHERE IsActive = 1';
    const params: Record<string, any> = {};

    if (search) {
      if (config.type === 'mssql') {
        query += ` AND (FirstName LIKE @search OR LastName LIKE @search OR Email LIKE @search OR EmployeeId LIKE @search)`;
        params.search = `%${search}%`;
      } else {
        query += ` AND (FirstName LIKE ? OR LastName LIKE ? OR Email LIKE ? OR EmployeeId LIKE ?)`;
        params.search = `%${search}%`;
      }
    }

    if (department && department !== 'all') {
      if (config.type === 'mssql') {
        query += ` AND Department = @department`;
        params.department = department;
      } else {
        query += ` AND Department = ?`;
        params.department = department;
      }
    }

    query += ' ORDER BY FirstName, LastName';

    const users = await executeQuery(query, params);

    const employees = users.map((user: any) => ({
      id: user.Id.toString(),
      email: user.Email,
      employeeId: user.EmployeeId,
      firstName: user.FirstName,
      lastName: user.LastName,
      role: user.Role,
      department: user.Department,
      position: user.Position,
      joinDate: user.JoinDate,
      phone: user.Phone,
      address: user.Address,
      avatar: user.Avatar,
    }));

    res.json(employees);
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getEmployeeById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const config = getDatabaseConfig();

    let user;
    if (config.type === 'mssql') {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Id = @id AND IsActive = 1',
        { id: parseInt(id) }
      );
      user = users[0];
    } else {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Id = ? AND IsActive = 1',
        { id: parseInt(id) }
      );
      user = users[0];
    }

    if (!user) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json({
      id: user.Id.toString(),
      email: user.Email,
      employeeId: user.EmployeeId,
      firstName: user.FirstName,
      lastName: user.LastName,
      role: user.Role,
      department: user.Department,
      position: user.Position,
      joinDate: user.JoinDate,
      phone: user.Phone,
      address: user.Address,
      avatar: user.Avatar,
    });
  } catch (error) {
    console.error('Get employee error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createEmployee = async (req: Request, res: Response) => {
  try {
    const { email, employeeId, firstName, lastName, role, department, position, phone, address } = req.body;

    if (!email || !employeeId || !firstName || !lastName || !role) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const config = getDatabaseConfig();

    // Check if employee already exists
    let existing;
    if (config.type === 'mssql') {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = @email OR EmployeeId = @employeeId',
        { email, employeeId }
      );
      existing = users[0];
    } else {
      const users = await executeQuery(
        'SELECT * FROM Users WHERE Email = ? OR EmployeeId = ?',
        { email, employeeId }
      );
      existing = users[0];
    }

    if (existing) {
      return res.status(400).json({ error: 'Employee already exists' });
    }

    // Create user with temporary password
    const bcrypt = await import('bcryptjs');
    const tempPassword = await bcrypt.default.hash('temp123', 10);

    if (config.type === 'mssql') {
      await executeQuery(
        `INSERT INTO Users (Email, EmployeeId, PasswordHash, FirstName, LastName, Role, Department, Position, Phone, Address, JoinDate)
         VALUES (@email, @employeeId, @passwordHash, @firstName, @lastName, @role, @department, @position, @phone, @address, GETDATE())`,
        { email, employeeId, passwordHash: tempPassword, firstName, lastName, role, department, position, phone, address }
      );
    } else {
      await executeQuery(
        `INSERT INTO Users (Email, EmployeeId, PasswordHash, FirstName, LastName, Role, Department, Position, Phone, Address, JoinDate)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURDATE())`,
        { email, employeeId, passwordHash: tempPassword, firstName, lastName, role, department, position, phone, address }
      );
    }

    res.status(201).json({ success: true, message: 'Employee created successfully' });
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

