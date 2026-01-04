# How to Set a Static Port for SQL Server

## Steps:

1. **In SQL Server Configuration Manager**, go to:
   - SQL Server Network Configuration → Protocols for SQLEXPRESS
   - Double-click **TCP/IP**

2. **Go to "IP Addresses" tab**

3. **Scroll down to "IPAll" section** (at the very bottom)

4. **Clear "TCP Dynamic Ports"** field (delete the 0)

5. **Set "TCP Port" to `1433`** (or any available port like 1434, 1435, etc.)

6. **Click OK**

7. **Restart SQL Server service**:
   - Go to SQL Server Services
   - Right-click "SQL Server (SQLEXPRESS)"
   - Click **Restart**

8. **Update your `.env` file**:
   ```env
   MSSQL_SERVER=DESKTOPITCDJAGO
   MSSQL_PORT=1433
   ```
   (Remove `\SQLEXPRESS` and specify the port)

9. **Try connecting again**

