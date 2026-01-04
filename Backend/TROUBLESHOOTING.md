# Troubleshooting SQL Server Connection Issues

## Error: "Port for SQLEXPRESS not found"

This error occurs when the SQL Server Browser service is not running or the named instance cannot be resolved.

### Solution 1: Start SQL Server Browser Service (Recommended)

1. **Open Services** (Press `Win + R`, type `services.msc`, press Enter)

2. **Find "SQL Server Browser"** in the list

3. **Right-click → Start** (or set it to Automatic so it starts on boot)

4. **Try connecting again**

### Solution 2: Find the Actual Port and Use It

1. **Open SQL Server Configuration Manager**
   - Press `Win + R`, type `SQLServerManagerXX.msc` (XX = your SQL version, e.g., 15 for 2019)
   - Or search "SQL Server Configuration Manager" in Start Menu

2. **Navigate to**: SQL Server Network Configuration → Protocols for SQLEXPRESS

3. **Enable TCP/IP** (if not enabled):
   - Right-click TCP/IP → Enable
   - Restart SQL Server service

4. **Find the Port**:
   - Double-click TCP/IP → IP Addresses tab
   - Scroll to "IPAll" section
   - Note the "TCP Dynamic Ports" or "TCP Port" value (e.g., 1433, 1434, or a dynamic port)

5. **Update your `.env` file**:
   ```env
   MSSQL_SERVER=DESKTOPITCDJAGO
   MSSQL_PORT=1433
   ```
   (Use the port number you found, and remove `\SQLEXPRESS` from server name)

### Solution 3: Use localhost (If connecting from same machine)

If you're connecting from the same computer where SQL Server is installed:

Update your `.env` file:
```env
MSSQL_SERVER=localhost\SQLEXPRESS
```

Or if that doesn't work:
```env
MSSQL_SERVER=127.0.0.1\SQLEXPRESS
```

### Solution 4: Use Default Instance (If available)

If you have a default SQL Server instance (not named), try:

```env
MSSQL_SERVER=DESKTOPITCDJAGO
MSSQL_PORT=1433
```

(Remove `\SQLEXPRESS` and specify port 1433)

### Solution 5: Enable SQL Server Authentication (Temporary Workaround)

If Windows Authentication continues to fail, you can temporarily use SQL Authentication:

1. **Enable SQL Server Authentication**:
   - Open SSMS
   - Right-click server → Properties → Security
   - Select "SQL Server and Windows Authentication mode"
   - Click OK
   - Restart SQL Server service

2. **Create a SQL Login**:
   ```sql
   CREATE LOGIN hrms_user WITH PASSWORD = 'YourSecurePassword123!';
   USE DayflowHR;
   CREATE USER hrms_user FOR LOGIN hrms_user;
   ALTER ROLE db_owner ADD MEMBER hrms_user;
   ```

3. **Update `.env`**:
   ```env
   MSSQL_SERVER=DESKTOPITCDJAGO\SQLEXPRESS
   MSSQL_DATABASE=DayflowHR
   MSSQL_USER=hrms_user
   MSSQL_PASSWORD=YourSecurePassword123!
   ```

### Quick Test: Check SQL Server is Running

Run this in PowerShell:
```powershell
Get-Service | Where-Object {$_.DisplayName -like "*SQL*"}
```

Make sure these services are **Running**:
- SQL Server (SQLEXPRESS)
- SQL Server Browser

### Verify Connection from SSMS

1. Open SQL Server Management Studio
2. Try connecting with: `DESKTOPITCDJAGO\SQLEXPRESS`
3. If it works in SSMS but not in Node.js, it's likely the Browser service

### Common Ports

- **Default Instance**: 1433
- **Named Instances**: Dynamic (requires Browser service)
- **SQL Server Browser**: 1434 (UDP)

### Still Having Issues?

1. Check Windows Firewall - ensure SQL Server ports are allowed
2. Check SQL Server Error Log for connection attempts
3. Try connecting with `sqlcmd`:
   ```cmd
   sqlcmd -S DESKTOPITCDJAGO\SQLEXPRESS -E
   ```
   (If this works, the issue is with the Node.js connection, not SQL Server)

