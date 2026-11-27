<?php
// تنظیم تایم‌زون به وقت ایران
date_default_timezone_set('Asia/Tehran');

ini_set('display_errors', '0');
error_reporting(E_ALL);

function db(): PDO
{
  static $pdo = null;
  if ($pdo !== null) return $pdo;

  $config = require __DIR__ . '/../config.php';
  $db = $config['db'];
  $dsn = "mysql:host={$db['host']};port={$db['port']};dbname={$db['name']};charset={$db['charset']}";

  try {
    $pdo = new PDO($dsn, $db['user'], $db['pass'], [
      PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
      PDO::ATTR_EMULATE_PREPARES   => false,
    ]);

    // همگام‌سازی تایم‌زون MySQL با PHP (ایران)
    $pdo->exec("SET time_zone = '+03:30'");
  } catch (PDOException $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['error' => 'db_connection_failed']);
    exit;
  }
  return $pdo;
}