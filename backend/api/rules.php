<?php
require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

set_cors();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$id     = isset($_GET['id']) ? (int)$_GET['id'] : null;
$pdo    = db();

try {
  switch ($method) {
    case 'GET':
      $sql = "SELECT r.*, d.name AS device_name 
                    FROM alert_rules r 
                    JOIN devices d ON r.device_id = d.id 
                    ORDER BY r.id DESC";
      $rows = $pdo->query($sql)->fetchAll();
      json_ok($rows);
      break;

    case 'POST':
      $body = read_json_body();
      $stmt = $pdo->prepare(
        'INSERT INTO alert_rules (device_id, metric, operator, threshold, severity, cooldown_seconds, enabled)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
      );
      $stmt->execute([
        (int)$body['device_id'],
        $body['metric'],
        $body['operator'],
        (float)$body['threshold'],
        $body['severity'],
        (int)($body['cooldown_seconds'] ?? 300),
        (int)($body['enabled'] ?? 1)
      ]);
      json_ok(['id' => $pdo->lastInsertId()], 201);
      break;

    case 'PUT':
      if (!$id) json_err('id الزامی است', 422);
      $body = read_json_body();
      $stmt = $pdo->prepare(
        'UPDATE alert_rules 
                 SET device_id=?, metric=?, operator=?, threshold=?, severity=?, cooldown_seconds=?, enabled=?
                 WHERE id=?'
      );
      $stmt->execute([
        (int)$body['device_id'],
        $body['metric'],
        $body['operator'],
        (float)$body['threshold'],
        $body['severity'],
        (int)$body['cooldown_seconds'],
        (int)$body['enabled'],
        $id
      ]);
      json_ok(['updated' => true]);
      break;

    case 'DELETE':
      if (!$id) json_err('id الزامی است', 422);
      $pdo->prepare('DELETE FROM alert_rules WHERE id=?')->execute([$id]);
      json_ok(['deleted' => true]);
      break;
  }
} catch (Throwable $e) {
  json_err('خطای سرور', 500);
}