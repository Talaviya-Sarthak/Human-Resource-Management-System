import { Request, Response } from 'express';
import { executeQuery } from '../database/connection.js';
import { getDatabaseConfig } from '../database/config.js';

export const getAttendance = async (req: Request, res: Response) => {
  try {
    const { employeeId, startDate, endDate, date } = req.query;
    const config = getDatabaseConfig();

    let query = `
      SELECT ar.*, u.FirstName + ' ' + u.LastName as EmployeeName, u.EmployeeId
      FROM AttendanceRecords ar
      INNER JOIN Users u ON ar.EmployeeId = u.Id
      WHERE 1=1
    `;
    const params: Record<string, any> = {};

    // Filter by employeeId if provided
    if (employeeId) {
      if (config.type === 'mssql') {
        query += ` AND ar.EmployeeId = @employeeId`;
        params.employeeId = parseInt(employeeId as string);
      } else {
        query += ` AND ar.EmployeeId = ?`;
        params.employeeId = parseInt(employeeId as string);
      }
    }

    if (date) {
      if (config.type === 'mssql') {
        query += ` AND ar.Date = @date`;
        params.date = date;
      } else {
        query += ` AND ar.Date = ?`;
        params.date = date;
      }
    } else if (startDate && endDate) {
      if (config.type === 'mssql') {
        query += ` AND ar.Date BETWEEN @startDate AND @endDate`;
        params.startDate = startDate;
        params.endDate = endDate;
      } else {
        query += ` AND ar.Date BETWEEN ? AND ?`;
        params.startDate = startDate;
        params.endDate = endDate;
      }
    }

    query += ' ORDER BY ar.Date DESC';

    const records = await executeQuery(query, params);

    res.json(records.map((record: any) => ({
      id: record.Id.toString(),
      employeeId: record.EmployeeId.toString(),
      employeeName: record.EmployeeName || `${record.FirstName} ${record.LastName}`,
      date: record.Date,
      checkIn: record.CheckIn,
      checkOut: record.CheckOut,
      status: record.Status,
      workHours: record.WorkHours,
      notes: record.Notes,
    })));
  } catch (error) {
    console.error('Get attendance error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const checkIn = async (req: Request, res: Response) => {
  try {
    const { employeeId } = req.body;

    if (!employeeId) {
      return res.status(400).json({ error: 'Employee ID is required' });
    }

    const config = getDatabaseConfig();
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toTimeString().split(' ')[0].substring(0, 5);

    // Check if already checked in today
    let existing;
    if (config.type === 'mssql') {
      const records = await executeQuery(
        'SELECT * FROM AttendanceRecords WHERE EmployeeId = @employeeId AND Date = @date',
        { employeeId: parseInt(employeeId), date: today }
      );
      existing = records[0];
    } else {
      const records = await executeQuery(
        'SELECT * FROM AttendanceRecords WHERE EmployeeId = ? AND Date = ?',
        { employeeId: parseInt(employeeId), date: today }
      );
      existing = records[0];
    }

    if (existing) {
      return res.status(400).json({ error: 'Already checked in today' });
    }

    if (config.type === 'mssql') {
      await executeQuery(
        `INSERT INTO AttendanceRecords (EmployeeId, Date, CheckIn, Status)
         VALUES (@employeeId, @date, @checkIn, 'present')`,
        { employeeId: parseInt(employeeId), date: today, checkIn: now }
      );
    } else {
      await executeQuery(
        `INSERT INTO AttendanceRecords (EmployeeId, Date, CheckIn, Status)
         VALUES (?, ?, ?, 'present')`,
        { employeeId: parseInt(employeeId), date: today, checkIn: now }
      );
    }

    res.json({ success: true, message: 'Checked in successfully' });
  } catch (error) {
    console.error('Check in error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const checkOut = async (req: Request, res: Response) => {
  try {
    const { employeeId } = req.body;

    if (!employeeId) {
      return res.status(400).json({ error: 'Employee ID is required' });
    }

    const config = getDatabaseConfig();
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toTimeString().split(' ')[0].substring(0, 5);

    // Get today's attendance record
    let record;
    if (config.type === 'mssql') {
      const records = await executeQuery(
        'SELECT * FROM AttendanceRecords WHERE EmployeeId = @employeeId AND Date = @date',
        { employeeId: parseInt(employeeId), date: today }
      );
      record = records[0];
    } else {
      const records = await executeQuery(
        'SELECT * FROM AttendanceRecords WHERE EmployeeId = ? AND Date = ?',
        { employeeId: parseInt(employeeId), date: today }
      );
      record = records[0];
    }

    if (!record) {
      return res.status(400).json({ error: 'No check-in record found for today' });
    }

    if (record.CheckOut) {
      return res.status(400).json({ error: 'Already checked out today' });
    }

    // Calculate work hours
    const checkInTime = new Date(`2000-01-01T${record.CheckIn}`);
    const checkOutTime = new Date(`2000-01-01T${now}`);
    const workHours = (checkOutTime.getTime() - checkInTime.getTime()) / (1000 * 60 * 60);

    if (config.type === 'mssql') {
      await executeQuery(
        `UPDATE AttendanceRecords SET CheckOut = @checkOut, WorkHours = @workHours WHERE Id = @id`,
        { checkOut: now, workHours: workHours.toFixed(2), id: record.Id }
      );
    } else {
      await executeQuery(
        `UPDATE AttendanceRecords SET CheckOut = ?, WorkHours = ? WHERE Id = ?`,
        { checkOut: now, workHours: workHours.toFixed(2), id: record.Id }
      );
    }

    res.json({ success: true, message: 'Checked out successfully' });
  } catch (error) {
    console.error('Check out error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

