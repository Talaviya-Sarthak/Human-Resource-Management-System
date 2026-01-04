import { Request, Response } from 'express';
import { executeQuery } from '../database/connection.js';
import { getDatabaseConfig } from '../database/config.js';

export const getPayrollRecords = async (req: Request, res: Response) => {
  try {
    const { employeeId, month, year } = req.query;
    const config = getDatabaseConfig();

    let query = `
      SELECT pr.*, u.FirstName + ' ' + u.LastName as EmployeeName, u.EmployeeId as EmpId
      FROM PayrollRecords pr
      INNER JOIN Users u ON pr.EmployeeId = u.Id
      WHERE 1=1
    `;
    const params: Record<string, any> = {};

    // Filter by employeeId if provided
    if (employeeId) {
      if (config.type === 'mssql') {
        query += ` AND pr.EmployeeId = @employeeId`;
        params.employeeId = parseInt(employeeId as string);
      } else {
        query += ` AND pr.EmployeeId = ?`;
        params.employeeId = parseInt(employeeId as string);
      }
    }

    if (month) {
      if (config.type === 'mssql') {
        query += ` AND pr.Month = @month`;
        params.month = month;
      } else {
        query += ` AND pr.Month = ?`;
        params.month = month;
      }
    }

    if (year) {
      if (config.type === 'mssql') {
        query += ` AND pr.Year = @year`;
        params.year = parseInt(year as string);
      } else {
        query += ` AND pr.Year = ?`;
        params.year = parseInt(year as string);
      }
    }

    query += ' ORDER BY pr.Year DESC, pr.Month DESC';

    const records = await executeQuery(query, params);

    res.json(records.map((record: any) => ({
      id: record.Id.toString(),
      employeeId: record.EmployeeId.toString(),
      month: record.Month,
      year: record.Year,
      basicSalary: parseFloat(record.BasicSalary),
      allowances: parseFloat(record.Allowances),
      deductions: parseFloat(record.Deductions),
      netSalary: parseFloat(record.NetSalary),
      status: record.Status,
      paidOn: record.PaidOn,
    })));
  } catch (error) {
    console.error('Get payroll records error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createPayrollRecord = async (req: Request, res: Response) => {
  try {
    const { employeeId, month, year, basicSalary, allowances, deductions } = req.body;

    if (!employeeId || !month || !year || !basicSalary) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const netSalary = (parseFloat(basicSalary) || 0) + (parseFloat(allowances) || 0) - (parseFloat(deductions) || 0);

    const config = getDatabaseConfig();

    if (config.type === 'mssql') {
      await executeQuery(
        `INSERT INTO PayrollRecords (EmployeeId, Month, Year, BasicSalary, Allowances, Deductions, NetSalary, Status)
         VALUES (@employeeId, @month, @year, @basicSalary, @allowances, @deductions, @netSalary, 'draft')`,
        { employeeId: parseInt(employeeId), month, year: parseInt(year), basicSalary, allowances: allowances || 0, deductions: deductions || 0, netSalary }
      );
    } else {
      await executeQuery(
        `INSERT INTO PayrollRecords (EmployeeId, Month, Year, BasicSalary, Allowances, Deductions, NetSalary, Status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'draft')`,
        { employeeId: parseInt(employeeId), month, year: parseInt(year), basicSalary, allowances: allowances || 0, deductions: deductions || 0, netSalary }
      );
    }

    res.status(201).json({ success: true, message: 'Payroll record created successfully' });
  } catch (error) {
    console.error('Create payroll record error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

