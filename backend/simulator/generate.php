<?php
require_once __DIR__ . '/../includes/simulator.php';

$loop  = in_array('--loop', $argv ?? [], true);
$ticks = 1;

// خواندن پارامتر --ticks از خط فرمان (مثلاً --ticks=12)
foreach ($argv ?? [] as $arg) {
  if (str_starts_with($arg, '--ticks=')) {
    $ticks = max(1, min(60, (int)substr($arg, 8)));
  }
}

if (!$loop) {
  $res = run_simulation_step($ticks);
  echo date('H:i:s') . " - Generated: {$res['updates']} | Online: {$res['online']} | Offline: {$res['offline']} | Alerts: {$res['alerts']}\n";
  exit(0);
}

echo "Simulator loop started (Ctrl+C to stop)\n";
while (true) {
  $res = run_simulation_step(1);
  echo date('H:i:s') . " - Generated: {$res['updates']} | Online: {$res['online']} | Offline: {$res['offline']} | Alerts: {$res['alerts']}\n";
  sleep(5);
}