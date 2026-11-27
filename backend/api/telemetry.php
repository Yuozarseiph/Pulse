<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

set_cors();

$pdo      = db();
$deviceId = isset($_GET['device_id']) ? (int)$_GET['device_id'] : null;

try {
  if ($deviceId !== null) {
    $limit = isset($_GET['limit']) ? max(1, min(500, (int)$_GET['limit'])) : 50;
    $stmt  = $pdo->prepare(
      'SELECT recorded_at, temperature, humidity, pressure
             FROM telemetry WHERE device_id = ?
             ORDER BY recorded_at DESC, id DESC
             LIMIT ?'
    );
    $stmt->bindValue(1, $deviceId, PDO::PARAM_INT);
    $stmt->bindValue(2, $limit, PDO::PARAM_INT);
    $stmt->execute();
    $rows = array_reverse($stmt->fetchAll());
    json_ok($rows);
  }

  // میانگین ۱ دقیقه‌ای همه دستگاه‌ها در ۲۴ ساعت اخیر (برای حرکت سریع‌تر نمودار)
  $stmt = $pdo->query("
        SELECT
            MIN(recorded_at)            AS recorded_at,
            ROUND(AVG(temperature), 2)  AS temperature,
            ROUND(AVG(humidity), 2)     AS humidity
        FROM telemetry
        WHERE recorded_at >= NOW() - INTERVAL 24 HOUR
        GROUP BY FLOOR(UNIX_TIMESTAMP(recorded_at) / 60)
        ORDER BY MIN(recorded_at) ASC
    ");
  json_ok($stmt->fetchAll());
} catch (Throwable $e) {
  error_log('[telemetry] ' . $e->getMessage());
  json_err('خطا در دریافت تله‌متری', 500);
}