<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

set_cors();

$pdo = db();

try {
  $counts = $pdo->query("SELECT
      COUNT(CASE WHEN status IN ('online', 'warning', 'error') THEN 1 END) AS active,
      COUNT(CASE WHEN status = 'offline' THEN 1 END) AS offline
    FROM devices")->fetch();
  $active  = (int)$counts['active'];
  $offline = (int)$counts['offline'];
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