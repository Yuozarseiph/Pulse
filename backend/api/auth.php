<?php
// تنظیم پارامترهای کوکی سشن
session_set_cookie_params([
  'lifetime' => 86400,
  'path' => '/',
  'domain' => '',
  'secure' => false,
  'httponly' => true,
  'samesite' => 'Lax'
]);

require_once __DIR__ . '/../includes/db.php';
require_once __DIR__ . '/../includes/response.php';

session_start();
set_cors();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$pdo    = db();

try {
  if ($method === 'POST') {
    $body = read_json_body();
    $action = $_GET['action'] ?? '';

    if ($action === 'login') {
      $username = trim($body['username'] ?? '');
      $password = $body['password'] ?? '';

      $stmt = $pdo->prepare('SELECT * FROM users WHERE username = ?');
      $stmt->execute([$username]);
      $user = $stmt->fetch();

      if ($user && password_verify($password, $user['password_hash'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        $_SESSION['role'] = $user['role'];

        json_ok([
          'id' => $user['id'],
          'username' => $user['username'],
          'role' => $user['role']
        ]);
      } else {
        json_err('نام کاربری یا رمز عبور اشتباه است', 401);
      }
    }

    if ($action === 'logout') {
      session_destroy();
      json_ok(['logged_out' => true]);
    }
  }

  if ($method === 'GET') {
    if (isset($_SESSION['user_id'])) {
      json_ok([
        'id' => $_SESSION['user_id'],
        'username' => $_SESSION['username'],
        'role' => $_SESSION['role']
      ]);
    } else {
      json_err('Unauthorized', 401);
    }
  }
} catch (Throwable $e) {
  json_err('خطای سرور', 500);
}