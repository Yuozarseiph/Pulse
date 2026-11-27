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
      if ($id !== null) {
        $stmt = $pdo->prepare('SELECT * FROM devices WHERE id = ?');
        $stmt->execute([$id]);
        $row = $stmt->fetch();
        if (!$row) json_err('دستگاه پیدا نشد', 404);
        json_ok($row);
      }
      $rows = $pdo->query('SELECT * FROM devices ORDER BY id ASC')->fetchAll();
      json_ok($rows);
      break;

    case 'POST': {
        $body     = read_json_body();
        $name     = trim($body['name'] ?? '');
        $location = trim($body['location'] ?? '');
        $status   = $body['status'] ?? 'offline';
        if ($name === '') json_err('نام دستگاه الزامی است', 422);
        if (!in_array($status, ['online', 'offline', 'warning', 'error'], true)) $status = 'offline';

        $stmt = $pdo->prepare('INSERT INTO devices (name, location, status) VALUES (?, ?, ?)');
        $stmt->execute([$name, $location, $status]);

        $stmt = $pdo->prepare('SELECT * FROM devices WHERE id = ?');
        $stmt->execute([(int)$pdo->lastInsertId()]);
        json_ok($stmt->fetch(), 201);
        break;
      }

    case 'PUT':
    case 'PATCH': {
        if ($id === null) json_err('id الزامی است', 422);
        $body = read_json_body();

        $stmt = $pdo->prepare('SELECT * FROM devices WHERE id = ?');
        $stmt->execute([$id]);
        $cur = $stmt->fetch();
        if (!$cur) json_err('دستگاه پیدا نشد', 404);

        $name     = $body['name']     ?? $cur['name'];
        $location = $body['location'] ?? $cur['location'];
        $status   = $body['status']   ?? $cur['status'];
        if (!in_array($status, ['online', 'offline', 'warning', 'error'], true)) $status = $cur['status'];

        $stmt = $pdo->prepare('UPDATE devices SET name=?, location=?, status=? WHERE id=?');
        $stmt->execute([$name, $location, $status, $id]);

        $stmt = $pdo->prepare('SELECT * FROM devices WHERE id = ?');
        $stmt->execute([$id]);
        json_ok($stmt->fetch());
        break;
      }

    case 'DELETE':
      if ($id === null) json_err('id الزامی است', 422);
      $stmt = $pdo->prepare('DELETE FROM devices WHERE id = ?');
      $stmt->execute([$id]);
      if ($stmt->rowCount() === 0) json_err('دستگاه پیدا نشد', 404);
      json_ok(['deleted' => true, 'id' => $id]);
      break;

    default:
      json_err('متد پشتیبانی نمی‌شود', 405);
  }
} catch (Throwable $e) {
  json_err('خطای سرور', 500);
}