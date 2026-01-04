import dotenv from 'dotenv';
import type { ConnectionPool } from 'mssql';
import type { Pool } from 'mysql2/promise';

dotenv.config();

export interface DatabaseConfig {
  type: 'mssql' | 'mysql';
  mssql?: {
    server: string;
    database: string;
    user?: string;
    password?: string;
    options: {
      encrypt: boolean;
      trustServerCertificate: boolean;
      enableArithAbort: boolean;
      authentication?: {
        type: string;
      };
    };
    port?: number;
  };
  mysql?: {
    host: string;
    port: number;
    database: string;
    user: string;
    password: string;
    waitForConnections: boolean;
    connectionLimit: number;
    queueLimit: number;
  };
}

let dbPool: ConnectionPool | Pool | null = null;

export const getDatabaseConfig = (): DatabaseConfig => {
  const dbType = (process.env.DB_TYPE || 'mssql').toLowerCase() as 'mssql' | 'mysql';

  if (dbType === 'mssql') {
    // Default to Windows Authentication - only use SQL auth if explicitly provided
    const useWindowsAuth = !process.env.MSSQL_USER || !process.env.MSSQL_PASSWORD;
    
    return {
      type: 'mssql',
      mssql: {
        server: process.env.MSSQL_SERVER || 'localhost\\SQLEXPRESS',
        database: process.env.MSSQL_DATABASE || 'DayflowHR',
        user: useWindowsAuth ? undefined : process.env.MSSQL_USER,
        password: useWindowsAuth ? undefined : process.env.MSSQL_PASSWORD,
        options: {
          encrypt: process.env.MSSQL_ENCRYPT === 'true' || false,
          trustServerCertificate: process.env.MSSQL_TRUST_CERTIFICATE === 'true' || true,
          enableArithAbort: true,
          ...(useWindowsAuth && {
            authentication: {
              type: 'default',
            },
          }),
        },
        port: process.env.MSSQL_PORT ? parseInt(process.env.MSSQL_PORT) : 1433,
      },
    };
  } else {
    return {
      type: 'mysql',
      mysql: {
        host: process.env.MYSQL_HOST || 'localhost',
        port: process.env.MYSQL_PORT ? parseInt(process.env.MYSQL_PORT) : 3306,
        database: process.env.MYSQL_DATABASE || 'dayflow_hr',
        user: process.env.MYSQL_USER || 'root',
        password: process.env.MYSQL_PASSWORD || '',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
      },
    };
  }
};

export const setDatabasePool = (pool: ConnectionPool | Pool) => {
  dbPool = pool;
};

export const getDatabasePool = (): ConnectionPool | Pool => {
  if (!dbPool) {
    throw new Error('Database pool not initialized. Call connectDatabase() first.');
  }
  return dbPool;
};

