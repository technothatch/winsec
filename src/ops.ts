import { spawn } from "node:child_process";

export interface AuditResult {
  category: string;
  findings: Array<Record<string, unknown>>;
}

function run(command: string, args: string[]): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", reject);
    child.on("close", (code) => resolve({ stdout, stderr, exitCode: code ?? -1 }));
  });
}

const SCRIPTS: Record<string, string> = {
  firewall:
    "$f = @(Get-NetFirewallRule -Enabled True -ErrorAction SilentlyContinue); if ($f.Count -eq 0) { Write-Output '[]' } else { $f | Select-Object DisplayName, Direction, Action, Enabled | ConvertTo-Json -Compress | Write-Output }",
  tasks:
    "$t = @(Get-ScheduledTask -ErrorAction SilentlyContinue); if ($t.Count -eq 0) { Write-Output '[]' } else { $t | Select-Object TaskName, State | ConvertTo-Json -Compress | Write-Output }",
  services:
    "$s = @(Get-Service -ErrorAction SilentlyContinue | Where-Object { $_.Status -eq 'Running' }); if ($s.Count -eq 0) { Write-Output '[]' } else { $s | Select-Object Name, DisplayName, Status | ConvertTo-Json -Compress | Write-Output }",
  autoruns:
    "$run = Get-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run' -ErrorAction SilentlyContinue; $items = @(); if ($run) { $run.GetEnumerator() | ForEach-Object { $items += ('{0}={1}' -f $_.Key, $_.Value) } }; if ($items.Count -eq 0) { Write-Output '[]' } else { $items | ConvertTo-Json -Compress | Write-Output }",
};

/** Run a security audit category and return normalized findings. */
export async function audit(category: string): Promise<AuditResult> {
  const script = SCRIPTS[category];
  if (!script) {
    throw new Error(`winsec: unknown audit category ${category}`);
  }
  const res = await run("powershell.exe", ["-NoProfile", "-Command", script]);
  if (res.exitCode !== 0) {
    throw new Error(`winsec: audit failed for ${category}: ${res.stderr}`);
  }
  const parsed = JSON.parse(res.stdout.trim() || "[]");
  const findings = Array.isArray(parsed) ? parsed : [];
  return { category, findings };
}
