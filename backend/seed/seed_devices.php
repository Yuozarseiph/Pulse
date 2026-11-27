<?php
require_once __DIR__ . '/../includes/db.php';

$pdo = db();
$pdo->exec('SET FOREIGN_KEY_CHECKS = 0');
$pdo->exec('TRUNCATE TABLE devices');
$pdo->exec('SET FOREIGN_KEY_CHECKS = 1');

$rows = [
  ['سنسور انبار A',    'انبار مرکزی',   'online',  24.5, 45],
  ['سنسور انبار B',    'انبار مرکزی',   'online',  23.1, 48],
  ['سنسور سردخانه',    'سردخانه',       'online',  -2.3, 62],
  ['سنسور اتاق سرور',  'اتاق سرور',     'warning', 32.4, 38],
  ['سنسور گلخانه ۱',   'گلخانه',        'online',  27.8, 71],
  ['سنسور گلخانه ۲',   'گلخانه',        'online',  26.5, 68],
  ['سنسور آزمایشگاه',  'آزمایشگاه',     'online',  22.0, 42],
  ['سنسور دفتر اداری', 'ساختمان اداری', 'online',  24.0, 44],
  ['سنسور پارکینگ',    'پارکینگ',       'offline', 18.5, 55],
  ['سنسور پشت‌بام',    'پشت‌بام',       'error',   55.1, 35],
  ['سنسور ورودی',      'درب ورودی',     'online',  23.5, 46],
  ['سنسور انبار C',    'انبار غربی',    'warning', 29.8, 40],
  ['سنسور تصفیه‌خانه', 'تصفیه‌خانه',    'online',  25.0, 52],
  ['سنسور موتورخانه',  'موتورخانه',     'error',   82.2, 30],
  ['سنسور حیاط',       'حیاط',          'online',  21.4, 43],
];

$now  = date('Y-m-d H:i:s');
$stmt = $pdo->prepare(
  'INSERT INTO devices (name, location, status, last_seen, current_temperature, current_humidity)
     VALUES (?, ?, ?, ?, ?, ?)'
);
foreach ($rows as [$name, $loc, $status, $temp, $hum]) {
  $lastSeen = $status === 'online' ? $now : null;
  $stmt->execute([$name, $loc, $status, $lastSeen, $temp, $hum]);
}
echo "OK: " . count($rows) . " devices seeded.\n";