# backup_mysql_to_db.ps1
$sourceDb = "employeedb"
$backupDb = "employeedb_backup"

$mysql = "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysql.exe"
$mysqldump = "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe"
$defaultsFile = "C:\\mysql\\backup.cnf"

# Recreate backup database
& $mysql --defaults-extra-file=$defaultsFile -e "DROP DATABASE IF EXISTS $backupDb; CREATE DATABASE $backupDb;"

# Dump source (no CREATE DATABASE) and import into backup
& $mysqldump --defaults-extra-file=$defaultsFile --single-transaction --routines --events --triggers $sourceDb |
  & $mysql --defaults-extra-file=$defaultsFile $backupDb
