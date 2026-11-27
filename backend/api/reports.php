<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

set_cors();

$from = $_GET['from'] ?? date('Y-m-d', strtotime('-7 days'));
$to   = $_GET['to']   ?? date('Y-m-d');
$devId = isset($_GET['device_id']) ? (int)$_GET['device_id'] : null;

$pdo = db();

try {
  $sql = "
        SELECT 
            d.id AS device_id,
            d.name AS device_name,
            COUNT(t.id) AS telemetry_count,
            ROUND(AVG(t.temperature), 1) AS avg_temp,
            ROUND(MAX(t.temperature), 1) AS max_temp,
            ROUND(MIN(t.temperature), 1) AS min_temp,
            ROUND(AVG(t.humidity), 1) AS avg_hum,
            (SELECT COUNT(*) FROM alert_events ae 
             WHERE ae.device_id = d.id AND DATE(ae.created_at) BETWEEN ? AND ?) AS alerts_count
        FROM devices d
        LEFT JOIN telemetry t ON t.device_id = d.id AND DATE(t.recorded_at) BETWEEN ? AND ?
    ";

  $params = [$from, $to, $from, $to];

  if ($devId) {
    $sql .= " WHERE d.id = ?";
    $params[] = $devId;
  }

  $sql .= " GROUP BY d.id, d.name ORDER BY d.id";

  $stmt = $pdo->prepare($sql);
  $stmt->execute($params);
  json_ok($stmt->fetchAll());
} catch (Throwable $e) {
  json_err('خطا در تولید گزارش', 500);
}