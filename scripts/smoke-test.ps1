$ErrorActionPreference = 'Stop'

$base = 'http://localhost:3000'

function Login-Session([int]$UserId) {
  $sessionName = "s$UserId"
  Invoke-WebRequest -Uri "$base/api/auth/login" -Method Post -ContentType 'application/json' -SessionVariable $sessionName -Body (@{ id = $UserId } | ConvertTo-Json -Depth 3) | Out-Null
  return (Get-Variable -Name $sessionName -ValueOnly)
}

function Invoke-Json([string]$Uri, [string]$Method, $Session, $Body = $null) {
  if ($null -eq $Body) {
    return Invoke-RestMethod -Uri $Uri -Method $Method -WebSession $Session
  }
  return Invoke-RestMethod -Uri $Uri -Method $Method -WebSession $Session -ContentType 'application/json' -Body ($Body | ConvertTo-Json -Depth 6)
}

$emp = Login-Session 1
$empMe = Invoke-Json "$base/api/auth/me" 'Get' $emp
$empCreate = Invoke-Json "$base/api/goals" 'Post' $emp (@{ owner_id = 1; title = 'Smoke API Goal'; description = 'End-to-end smoke test'; uom = 'Numeric'; target = '100'; weight = 100 })
$empSubmit = Invoke-Json "$base/api/goals/submit" 'Post' $emp (@{ owner_id = 1 })
$empGoals = Invoke-Json "$base/api/goals?owner_id=1" 'Get' $emp

$mgr = Login-Session 2
$mgrMe = Invoke-Json "$base/api/auth/me" 'Get' $mgr
$subs = Invoke-Json "$base/api/goals/submissions?manager_id=2" 'Get' $mgr
$target = $subs | Where-Object { $_.title -eq 'Smoke API Goal' } | Select-Object -First 1
if (-not $target) { $target = $subs | Select-Object -First 1 }
$approve = Invoke-Json "$base/api/goals/approve" 'Post' $mgr (@{ goal_id = $target.id; action = 'approve'; edited = @{ weight = 100 } })
$achList = Invoke-Json "$base/api/achievements/list?manager_id=2" 'Get' $mgr

$admin = Login-Session 3
$adminMe = Invoke-Json "$base/api/auth/me" 'Get' $admin
$audit = Invoke-Json "$base/api/audit" 'Get' $admin
$csv = Invoke-WebRequest -Uri "$base/api/export/achievements" -WebSession $admin

[pscustomobject]@{
  employee = $empMe.user
  createdGoal = $empCreate
  submitMessage = $empSubmit.message
  employeeGoalCount = @($empGoals).Count
  manager = $mgrMe.user
  submissionsCount = @($subs).Count
  approvedMessage = $approve.message
  achievementsCount = @($achList).Count
  admin = $adminMe.user
  auditCount = @($audit).Count
  csvHeader = ($csv.Content -split "`n" | Select-Object -First 1)
} | ConvertTo-Json -Depth 6
