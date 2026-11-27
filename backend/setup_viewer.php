<?php
require_once __DIR__ . '/includes/db.php';

$pdo = db();
$username = 'viewer';
$password = 'viewer123';

// ساخت هش صحیح با الگوریتم bcrypt
$hash = password_hash($password, PASSWORD_BCRYPT);

// حذف کاربر قبلی اگر وجود دارد (برای جلوگیری از خطای تکراری بودن)
$pdo->exec("DELETE FROM users WHERE username = 'viewer'");

// درج کاربر جدید با نقش viewer
$stmt = $pdo->prepare("INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'viewer')");
$stmt->execute([$username, $hash]);

echo "کاربر بیننده با موفقیت ساخته شد.\n";
echo "نام کاربری: viewer\n";
echo "رمز عبور: viewer123\n";