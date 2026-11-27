<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

set_cors();

$pdo = db();

try {
  $active  = (int)$pdo->query("SELECT COUNT(*) FROM devices WHERE status = 'online'")->fetchColumn();
  $offline = (int)$pdo->query("SELECT COUNT(*) FROM devices WHERE status = 'offline'")->fetchColumn();
  $alerts  = (int)$pdo->query("SELECT COUNT(*) FROM alert_events WHERE resolved = 0")->fetchColumn();
  $rate5m  = (int)$pdo->query("SELECT COUNT(*) FROM telemetry WHERE recorded_at >= NOW() - INTERVAL 5 MINUTE")->fetchColumn();
  $rate    = (int) round($rate5m / 5);

  json_ok([
    'active'       => $active,
    'offline'      => $offline,
    'open_alerts'  => $alerts,
    'message_rate' => $rate,
  ]);
} catch (Throwable $e) {
  json_err('خطا در دریافت آمار', 500);
}