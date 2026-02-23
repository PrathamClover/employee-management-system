# backup_mysql.ps1
$timestamp = Get-Date -Format "yyyy-MM-dd_HH-mm-ss"
$backupDir = "D:\\db-backups"
$dbName = "employeedb"

if (!(Test-Path $backupDir)) { New-Item -ItemType Directory -Path $backupDir | Out-Null }

$mysqldump = "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe"

& $mysqldump --defaults-extra-file="C:\\mysql\\backup.cnf" `
  --databases $dbName `
  --single-transaction `
  --routines `
  --events `
  --triggers `
  > "$backupDir\\${dbName}_$timestamp.sql"
