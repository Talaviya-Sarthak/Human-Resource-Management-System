import { Request, Response } from 'express';
import { executeQuery } from '../database/connection.js';
import { getDatabaseConfig } from '../database/config.js';

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const { role, employeeId } = req.query;
    const config = getDatabaseConfig();
    const today = new Date().toISOString().split('T')[0];

    if (role === 'admin' || role === 'hr') {
      // Admin/HR Dashboard Stats
      const totalEmployees = await executeQuery(
        'SELECT COUNT(*) as count FROM Users WHERE IsActive = 1 AND Role = \'employee\'',
        {}
      );

      const presentToday = await executeQuery(
        config.type === 'mssql'
          ? 'SELECT COUNT(*) as count FROM AttendanceRecords WHERE Date = @today AND Status = \'present\''
          : 'SELECT COUNT(*) as count FROM AttendanceRecords WHERE Date = ? AND Status = \'present\'',
        { today }
      );

      const onLeave = await executeQuery(
        config.type === 'mssql'
          ? 'SELECT COUNT(*) as count FROM AttendanceRecords WHERE Date = @today AND Status = \'leave\''
          : 'SELECT COUNT(*) as count FROM AttendanceRecords WHERE Date = ? AND Status = \'leave\'',
        { today }
      );

      const pendingApprovals = await executeQuery(
        'SELECT COUNT(*) as count FROM LeaveRequests WHERE Status = \'pending\'',
        {}
      );

      res.json({
        totalEmployees: totalEmployees[0].count || 0,
        presentToday: presentToday[0].count || 0,
        onLeave: onLeave[0].count || 0,
        pendingApprovals: pendingApprovals[0].count || 0,
      });
    } else {
      // Employee Dashboard Stats
      if (!employeeId) {
        return res.status(400).json({ error: 'Employee ID is required' });
      }

      const todayAttendance = await executeQuery(
        config.type === 'mssql'
          ? 'SELECT * FROM AttendanceRecords WHERE EmployeeId = @employeeId AND Date = @today'
          : 'SELECT * FROM AttendanceRecords WHERE EmployeeId = ? AND Date = ?',
        { employeeId: parseInt(employeeId as string), today }
      );

      const leaveBalance = await executeQuery(
        config.type === 'mssql'
          ? 'SELECT * FROM LeaveBalances WHERE EmployeeId = @employeeId AND Year = @year'
          : 'SELECT * FROM LeaveBalances WHERE EmployeeId = ? AND Year = ?',
        { employeeId: parseInt(employeeId as string), year: new Date().getFullYear() }
      );

      const currentMonthPayroll = await executeQuery(
        config.type === 'mssql'
          ? `SELECT * FROM PayrollRecords WHERE EmployeeId = @employeeId AND Month = @month AND Year = @year`
          : `SELECT * FROM PayrollRecords WHERE EmployeeId = ? AND Month = ? AND Year = ?`,
        {
          employeeId: parseInt(employeeId as string),
          month: new Date().toLocaleString('default', { month: 'long' }),
          year: new Date().getFullYear(),
        }
      );

      res.json({
        todayAttendance: todayAttendance[0] || null,
        leaveBalance: leaveBalance[0] || {
          Annual: 20,
          Sick: 10,
          Personal: 5,
          AnnualUsed: 0,
          SickUsed: 0,
          PersonalUsed: 0,
        },
        currentMonthPayroll: currentMonthPayroll[0] || null,
      });
    }
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

