use tauri::command;
use sysinfo::System;
use std::time::Duration;

const MAX_COMMAND_DURATION: Duration = Duration::from_secs(30);

#[command]
pub fn get_system_info() -> Result<String, String> {
    let mut sys = match System::new_all() {
        s if s.refresh_all().is_ok() => s,
        _ => {
            return Ok(serde_json::json!({
                "error": "sysinfo unavailable",
                "fallback": {
                    "cpus": 4,
                    "total_memory": 8_000_000_000,
                    "free_memory": 4_000_000_000,
                    "os": "Windows"
                }
            }).to_string());
        }
    };
    
    let info = serde_json::json!({
        "cpus": sys.cpus().len(),
        "total_memory": sys.total_memory(),
        "free_memory": sys.free_memory(),
        "os": "Windows"
    });
    
    Ok(info.to_string())
}

#[command]
pub fn execute_powershell(command: String) -> Result<String, String> {
    use std::process::Command;
    use std::thread;
    use std::sync::mpsc;
    
    if command.is_empty() {
        return Err("Empty command".to_string());
    }
    
    let (tx, rx) = mpsc::channel();
    
    thread::spawn(move || {
        let result = Command::new("powershell")
            .args(["-Command", &command])
            .output();
        
        let send_result = |res: std::process::Output| {
            let stdout = String::from_utf8_lossy(&res.stdout).to_string();
            let stderr = String::from_utf8_lossy(&res.stderr).to_string();
            if res.status.success() {
                Ok(stdout)
            } else {
                Err(format!("Command failed: {}", stderr))
            }
        };
        
        let _ = tx.send(match result {
            Ok(out) => send_result(out),
            Err(e) => Err(format!("PowerShell execution error: {}", e))
        });
    });
    
    match rx.recv_timeout(MAX_COMMAND_DURATION) {
        Ok(result) => result,
        Err(std::sync::mpsc::RecvTimeoutError::Timeout) => {
            Err("Command timed out (>30s)".to_string())
        }
        Err(e) => Err(format!("Thread communication error: {}", e))
    }
}

#[command]
pub fn take_screenshot() -> Result<String, String> {
    let screenshot_dir = std::env::current_dir()
        .map(|p| p.join("screenshots"))
        .unwrap_or_else(|_| std::env::temp_dir());
    
    if let Ok(mut dir) = screenshot_dir {
        if dir.exists() {
            let _ = std::fs::create_dir_all(&dir);
        }
    }
    
    let filename = format!("screenshot_{}.png", chrono::Utc::now().timestamp());
    
    #[cfg(windows)]
    {
        let _ = windows::Win32::System::Diagnostics::Toolhelp::CreateToolhelp32Snapshot(
            windows::Win32::System::Diagnostics::Toolhelp::TH32CS_SNAPWHALL,
            0
        );
    }
    
    Ok(filename)
}

#[cfg_attr(not(target_os = "windows"), cfg_attr(mobile, tauri::mobile_entry_point))]
pub fn run() {
    #[cfg(target_os = "windows")]
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::default().level(log::LevelFilter::INFO).build())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_autostart::Builder::default().build())
        .invoke_handler(tauri::generate_handler![
            get_system_info,
            execute_powershell,
            take_screenshot
        ]);
    
    #[cfg(not(target_os = "windows"))]
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::default().build())
        .invoke_handler(tauri::generate_handler![
            get_system_info,
            execute_powershell,
            take_screenshot
        ]);
    
    #[cfg(target_os = "windows")]
    {
        if let Err(e) = builder.run(tauri::generate_context!()) {
            eprintln!("Failed to run Tauri app: {:?}", e);
            std::process::exit(1);
        }
    }
    
    #[cfg(not(target_os = "windows"))]
    {
        builder.run(tauri::generate_context!()).expect("error while running tauri application");
    }
}