# Tauri Desktop Agent - Known Limitations

## Build Requirements

### Required Tools
- **Rust**: `cargo` and `rustc` (version 1.70+)
- **Node.js**: v18+ with npm/yarn
- **Visual Studio Build Tools**: C++ development workload (MSVC linker)

### Installation Steps

```powershell
# 1. Install Rust (choose stable)
winget install -e --id RustLang.Rustup

# 2. Install Visual Studio Build Tools
# IMPORTANT: Must include Desktop development with C++ workload
winget install -e --id Microsoft.VisualStudio.2022.BuildTools

# 3. Restart terminal/PowerShell after installation

# 4. Install Tauri CLI globally
npm install -g @tauri-apps/cli

# 5. Install desktop-agent dependencies
cd desktop-agent
npm install
```

## Known Limitations on Windows

### 1. Windows Application Guard / WDAC Blocking

**Problem**: Windows Defender Application Control (WDAC) can block Tauri's native Windows API calls.

**Symptoms**:
- Build succeeds but app fails to launch
- "An Application Control policy has blocked this file" errors
- PowerShell commands fail silently

**Workarounds**:
```powershell
# Temporarily disable WDAC (requires admin)
# NOT RECOMMENDED for production
Set-RestrictionPolicy -Disabled $true
```

### 2. PowerShell Execution Policy

**Problem**: Default PowerShell execution policy may block scripts.

**Symptoms**:
- PowerShell commands return "execution of scripts is disabled"
- Automation commands fail

**Fix**:
```powershell
# Check current policy
Get-ExecutionPolicy

# Set to RemoteSigned (requires admin)
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### 3. Code Signing Requirements

**Problem**: Windows may require code signing for certain operations.

**Symptoms**:
- "The program is blocked by Windows Defender SmartScreen"
- "Unknown publisher" warnings

**Fix**: Self-sign or use corporate certificate for distribution.

### 4. Antivirus False Positives

**Problem**: Rust binaries may trigger antivirus false positives.

**Symptoms**:
- Antimalware Service Executor consumes CPU
- Files quarantined

**Fix**: Add exclusions in Windows Security or antivirus settings:
- `C:\path\to\sayali-desktop-agent.exe`
- `%LOCALAPPDATA%\Programs\sayali-desktop-agent`

## Common Build Errors

### Error: `error: failed to run custom build command for 'openssl-src'`

**Cause**: OpenSSL development files missing.

**Fix**:
```powershell
# Install OpenSSL via vcpkg
vcpkg install openssl:x64-windows
```

### Error: `LINK : fatal error LNK1181: cannot open input file`

**Cause**: Missing MSVC linker or libraries.

**Fix**: Install Visual Studio with "Desktop development with C++" workload.

### Error: `cargo: warning: workspace members are packages`

**Cause**: Tauri workspace configuration issue.

**Fix**: Ensure `tauri.conf.json` matches Cargo.toml package name.

### Error: `An Application Control policy has blocked this file`

**Cause**: Windows Defender Application Control (WDAC) or McAfee Application Control blocking Rust/Cargo executables.

**Fix**:
```powershell
# Check if WDAC is enabled
Get-CimInstance -ClassName Win32_DeviceGuard -Namespace root/Microsoft/Windows/Defender

# Add exclusions (requires admin):
# 1. Add to Windows Defender exclusions for %USERPROFILE%\.cargo\bin
# 2. Or disable WDAC temporarily for development

# Alternative: Use Windows Subsystem for Linux (WSL) for Rust builds
```

### Error: Rust toolchain `stable-x86_64-pc-windows-msvc` not found

**Cause**: MSVC toolchain components not installed with Visual Studio.

**Fix**:
```powershell
# Install MSVC components
vs_installer.exe install Microsoft.VisualStudio.Product.BuildTools --add Microsoft.VisualStudio.Component.VC.Tools.x86.x64
```

## Defensive Code Patterns

The desktop agent uses defensive programming to handle Windows-specific failures:

```rust
// Error handling pattern for PowerShell commands
#[command]
fn execute_powershell(command: String) -> Result<String, String> {
    use std::process::Command;
    
    let output = Command::new("powershell")
        .args(["-Command", &command])
        .output();
    
    match output {
        Ok(out) => {
            let stdout = String::from_utf8_lossy(&out.stdout).to_string();
            let stderr = String::from_utf8_lossy(&out.stderr).to_string();
            if out.status.success() {
                Ok(stdout)
            } else {
                Err(format!("Error: {}", stderr))
            }
        }
        Err(e) => Err(e.to_string()),
    }
}
```

## Fallback Options

If Tauri build fails, alternative approaches:

1. **Electron** (larger but more compatible):
   ```bash
   npm install electron
   ```

2. **WebView2 + Native Windows**:
   ```rust
   // Use Windows WebView2 control directly
   ```

3. **Python + Tauri Bridge**:
   - Use existing Python venv
   - Communicate via JSON-RPC over stdin/stdout

## Testing Without Full Build

You can test Tauri commands without building:

```bash
# Type check Rust code
cargo check

# Run tests
cargo test

# Clippy linting
cargo clippy
```

## Environment Variables

```bash
# Tauri configuration
TAURI_DEBUG=1                    # Enable debug output
TAURI_USE_WINDOWS_GPU_DRIVERS=1 # Use dedicated GPU if available

# Rust build flags
RUSTFLAGS="-C target-cpu=native"  # Optimize for current CPU
```

## Platform-Specific Notes

### Windows 11 Home
- Some Tauri features may require Pro/Enterprise
- WDAC restrictions are stricter

### Windows 10
- Requires Build Tools 2019 or later
- Some APIs require Windows 10 20H2+

### Corporate Environments
- May require IT approval for:
  - PowerShell execution
  - Windows API access
  - Network communications