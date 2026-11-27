<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

set_cors();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo    = db();

try {
  if ($method === 'GET') {
    $resolved = $_GET['resolved'] ?? null;
    $sql = "SELECT a.*, d.name AS device_name 
                FROM alert_events a 
                JOIN devices d ON a.device_id = d.id";

    if ($resolved === '0' || $resolved === '1') {
      $sql .= " WHERE a.resolved = " . (int)$resolved;
    }

    $sql .= " ORDER BY a.created_at DESC LIMIT 100";

    $stmt = $pdo->query($sql);
    json_ok($stmt->fetchAll());
  }

  if ($method === 'PUT' || $method === 'PATCH') {
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;
    if (!$id) json_err('id الزامی است', 422);

    $stmt = $pdo->prepare('UPDATE alert_events SET resolved = 1, resolved_at = NOW() WHERE id = ?');
    $stmt->execute([$id]);

    if ($stmt->rowCount() === 0) json_err('هشدار پیدا نشد', 404);
    json_ok(['resolved' => true, 'id' => $id]);
  }

  json_err('متد پشتیبانی نمی‌شود', 405);
} catch (Throwable $e) {
  json_err('خطای سرور', 500);
}