import { Request, Response } from 'express';
import { executeQuery } from '../database/connection.js';
import { getDatabaseConfig } from '../database/config.js';

export const getLeaveRequests = async (req: Request, res: Response) => {
  try {
    const { status, employeeId } = req.query;
    const config = getDatabaseConfig();

    let query = `
      SELECT lr.*, u.FirstName + ' ' + u.LastName as EmployeeName, u.EmployeeId as EmpId,
             r.FirstName + ' ' + r.LastName as ReviewerName
      FROM LeaveRequests lr
      INNER JOIN Users u ON lr.EmployeeId = u.Id
      LEFT JOIN Users r ON lr.ReviewedBy = r.Id
      WHERE 1=1
    `;
    const params: Record<string, any> = {};

    // Filter by employeeId if provided
    if (employeeId) {
      if (config.type === 'mssql') {
        query += ` AND lr.EmployeeId = @employeeId`;
        params.employeeId = parseInt(employeeId as string);
      } else {
        query += ` AND lr.EmployeeId = ?`;
        params.employeeId = parseInt(employeeId as string);
      }
    }

    if (status) {
      if (config.type === 'mssql') {
        query += ` AND lr.Status = @status`;
        params.status = status;
      } else {
        query += ` AND lr.Status = ?`;
        params.status = status;
      }
    }

    query += ' ORDER BY lr.AppliedOn DESC';

    const records = await executeQuery(query, params);

    res.json(records.map((record: any) => ({
      id: record.Id.toString(),
      employeeId: record.EmployeeId.toString(),
      employeeName: record.EmployeeName,
      leaveType: record.LeaveType,
      startDate: record.StartDate,
      endDate: record.EndDate,
      days: record.Days,
      reason: record.Reason,
      status: record.Status,
      appliedOn: record.AppliedOn,
      reviewedBy: record.ReviewedName,
      reviewedOn: record.ReviewedOn,
      comments: record.Comments,
    })));
  } catch (error) {
    console.error('Get leave requests error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const createLeaveRequest = async (req: Request, res: Response) => {
  try {
    const { employeeId, leaveType, startDate, endDate, reason } = req.body;

    if (!employeeId || !leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Calculate days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const days = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    const config = getDatabaseConfig();

    if (config.type === 'mssql') {
      await executeQuery(
        `INSERT INTO LeaveRequests (EmployeeId, LeaveType, StartDate, EndDate, Days, Reason, Status, AppliedOn)
         VALUES (@employeeId, @leaveType, @startDate, @endDate, @days, @reason, 'pending', GETDATE())`,
        { employeeId: parseInt(employeeId), leaveType, startDate, endDate, days, reason }
      );
    } else {
      await executeQuery(
        `INSERT INTO LeaveRequests (EmployeeId, LeaveType, StartDate, EndDate, Days, Reason, Status, AppliedOn)
         VALUES (?, ?, ?, ?, ?, ?, 'pending', NOW())`,
        { employeeId: parseInt(employeeId), leaveType, startDate, endDate, days, reason }
      );
    }

    res.status(201).json({ success: true, message: 'Leave request submitted successfully' });
  } catch (error) {
    console.error('Create leave request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const updateLeaveRequest = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, comments, reviewedBy } = req.body;

    if (!status || !['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const config = getDatabaseConfig();

    if (config.type === 'mssql') {
      await executeQuery(
        `UPDATE LeaveRequests 
         SET Status = @status, ReviewedBy = @reviewedBy, ReviewedOn = GETDATE(), Comments = @comments
         WHERE Id = @id`,
        { status, reviewedBy: reviewedBy ? parseInt(reviewedBy) : null, comments: comments || null, id: parseInt(id) }
      );
    } else {
      await executeQuery(
        `UPDATE LeaveRequests 
         SET Status = ?, ReviewedBy = ?, ReviewedOn = NOW(), Comments = ?
         WHERE Id = ?`,
        { status, reviewedBy: reviewedBy ? parseInt(reviewedBy) : null, comments: comments || null, id: parseInt(id) }
      );
    }

    res.json({ success: true, message: 'Leave request updated successfully' });
  } catch (error) {
    console.error('Update leave request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const getLeaveBalance = async (req: Request, res: Response) => {
  try {
    const { employeeId } = req.query;

    if (!employeeId) {
      return res.status(400).json({ error: 'Employee ID is required' });
    }

    const config = getDatabaseConfig();
    const currentYear = new Date().getFullYear();

    let balance;
    if (config.type === 'mssql') {
      const balances = await executeQuery(
        'SELECT * FROM LeaveBalances WHERE EmployeeId = @employeeId AND Year = @year',
        { employeeId: parseInt(employeeId as string), year: currentYear }
      );
      balance = balances[0];
    } else {
      const balances = await executeQuery(
        'SELECT * FROM LeaveBalances WHERE EmployeeId = ? AND Year = ?',
        { employeeId: parseInt(employeeId as string), year: currentYear }
      );
      balance = balances[0];
    }

    if (!balance) {
      // Create default balance
      if (config.type === 'mssql') {
        await executeQuery(
          `INSERT INTO LeaveBalances (EmployeeId, Annual, Sick, Personal, Year)
           VALUES (@employeeId, 20, 10, 5, @year)`,
          { employeeId: parseInt(employeeId as string), year: currentYear }
        );
      } else {
        await executeQuery(
          `INSERT INTO LeaveBalances (EmployeeId, Annual, Sick, Personal, Year)
           VALUES (?, 20, 10, 5, ?)`,
          { employeeId: parseInt(employeeId as string), year: currentYear }
        );
      }

      balance = {
        Annual: 20,
        Sick: 10,
        Personal: 5,
        AnnualUsed: 0,
        SickUsed: 0,
        PersonalUsed: 0,
      };
    }

    res.json({
      annual: balance.Annual,
      sick: balance.Sick,
      personal: balance.Personal,
      used: {
        annual: balance.AnnualUsed,
        sick: balance.SickUsed,
        personal: balance.PersonalUsed,
      },
    });
  } catch (error) {
    console.error('Get leave balance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

