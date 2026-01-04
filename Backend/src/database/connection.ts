import sql from 'mssql';
import mysql from 'mysql2/promise';
import { getDatabaseConfig, setDatabasePool, getDatabasePool } from './config.js';

let isConnected = false;

export async function connectDatabase() {
  if (isConnected) {
    return getDatabasePool();
  }

  const config = getDatabaseConfig();

  try {
    if (config.type === 'mssql') {
      // Parse server name and instance
      const serverParts = config.mssql!.server.split('\\');
      const serverName = serverParts[0];
      const instanceName = serverParts.length > 1 ? serverParts[1] : undefined;

      // Build connection string for Windows Authentication (more reliable)
      // If port is specified, use server,port format (static port)
      // Otherwise use server\instance format (named instance)
      const serverConnection = config.mssql!.port 
        ? `${serverName},${config.mssql!.port}` 
        : config.mssql!.server;
      
      let connectionString = `Server=${serverConnection};Database=${config.mssql!.database};`;
      
      // Use Windows Authentication by default (Integrated Security)
      // Only use SQL auth if both user and password are explicitly provided
      if (config.mssql!.user && config.mssql!.password) {
        connectionString += `User Id=${config.mssql!.user};Password=${config.mssql!.password};`;
      } else {
        // Windows Authentication (Integrated Security)
        connectionString += `Integrated Security=true;`;
      }

      connectionString += `Encrypt=${config.mssql!.options.encrypt};`;
      connectionString += `TrustServerCertificate=${config.mssql!.options.trustServerCertificate};`;
      connectionString += `Connection Timeout=30;`;

      const pool = new sql.ConnectionPool(connectionString);

      await pool.connect();
      setDatabasePool(pool);
      isConnected = true;
      console.log('✅ Connected to MS SQL Server');
      return pool;
    } else {
      const pool = mysql.createPool({
        host: config.mysql!.host,
        port: config.mysql!.port,
        database: config.mysql!.database,
        user: config.mysql!.user,
        password: config.mysql!.password,
        waitForConnections: config.mysql!.waitForConnections,
        connectionLimit: config.mysql!.connectionLimit,
        queueLimit: config.mysql!.queueLimit,
      });

      // Test connection
      const connection = await pool.getConnection();
      connection.release();
      
      setDatabasePool(pool);
      isConnected = true;
      console.log('✅ Connected to MySQL');
      return pool;
    }
  } catch (error) {
    console.error('❌ Database connection error:', error);
    throw error;
  }
}

export async function disconnectDatabase() {
  if (!isConnected) return;

  try {
    const pool = getDatabasePool();
    const config = getDatabaseConfig();

    if (config.type === 'mssql') {
      await (pool as sql.ConnectionPool).close();
    } else {
      await (pool as mysql.Pool).end();
    }

    isConnected = false;
    console.log('✅ Database disconnected');
  } catch (error) {
    console.error('❌ Error disconnecting database:', error);
    throw error;
  }
}

// Helper function to convert named parameters to positional for MySQL
function convertNamedToPositional(query: string, params?: Record<string, any>): { query: string; values: any[] } {
  if (!params) return { query, values: [] };

  const values: any[] = [];
  let paramIndex = 0;
  const paramMap: Record<string, number> = {};

  // Replace named parameters with ?
  const convertedQuery = query.replace(/@(\w+)/g, (match, paramName) => {
    if (!(paramName in paramMap)) {
      paramMap[paramName] = paramIndex++;
      values.push(params[paramName]);
    }
    return '?';
  });

  return { query: convertedQuery, values };
}

export async function executeQuery<T = any>(
  query: string,
  params?: Record<string, any>
): Promise<T[]> {
  const pool = getDatabasePool();
  const config = getDatabaseConfig();

  try {
    if (config.type === 'mssql') {
      const request = (pool as sql.ConnectionPool).request();
      
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          request.input(key, value);
        });
      }

      const result = await request.query(query);
      return result.recordset as T[];
    } else {
      // Convert named parameters to positional for MySQL
      const { query: mysqlQuery, values } = convertNamedToPositional(query, params);
      const [rows] = await (pool as mysql.Pool).execute(mysqlQuery, values);
      return rows as T[];
    }
  } catch (error) {
    console.error('Query execution error:', error);
    console.error('Query:', query);
    console.error('Params:', params);
    throw error;
  }
}

export async function executeProcedure<T = any>(
  procedureName: string,
  params?: Record<string, any>
): Promise<T[]> {
  const pool = getDatabasePool();
  const config = getDatabaseConfig();

  try {
    if (config.type === 'mssql') {
      const request = (pool as sql.ConnectionPool).request();
      
      if (params) {
        Object.entries(params).forEach(([key, value]) => {
          request.input(key, value);
        });
      }

      const result = await request.execute(procedureName);
      return result.recordset as T[];
    } else {
      // MySQL doesn't have stored procedures in the same way, use CALL
      const paramPlaceholders = params ? Object.keys(params).map(() => '?').join(', ') : '';
      const query = `CALL ${procedureName}(${paramPlaceholders})`;
      const [rows] = await (pool as mysql.Pool).execute(query, params ? Object.values(params) : []);
      return (rows as any[])[0] as T[];
    }
  } catch (error) {
    console.error('Procedure execution error:', error);
    throw error;
  }
}

