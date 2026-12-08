# Kill any existing Python/uvicorn processes on port 8000
tasklist /FI "IMAGENAME eq python.exe" 2>$null | ForEach-Object {
    if ($_ -match "python") {
        $parts = $_ -split '\s+'
        if ($parts[-1] -match "python") {
            Write-Host "Killing process: $($parts[-1])"
            taskkill /PID $parts[1] /F 2>$null
        }
    }
}

# Also try to kill anything on port 8000
netstat -ano 2>$null | findstr ":8000" | ForEach-Object {
    $parts = $_ -split '\s+'
    if ($parts[2] -match "\d+") {
        Write-Host "Killing process on port 8000: PID $($parts[2])"
        taskkill /PID $parts[2] /F 2>$null
    }
}

Write-Host "Restarting backend server..."