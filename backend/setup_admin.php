<?php
require_once __DIR__ . '/includes/db.php';

$pdo = db();
$username = 'admin';
$password = 'admin123';

// ساخت هش صحیح با الگوریتم bcrypt
$hash = password_hash($password, PASSWORD_BCRYPT);

// حذف کاربر قبلی اگر وجود دارد
$pdo->exec("DELETE FROM users WHERE username = 'admin'");

// درج کاربر جدید
$stmt = $pdo->prepare("INSERT INTO users (username, password_hash, role) VALUES (?, ?, 'admin')");
$stmt->execute([$username, $hash]);

echo "کاربر ادمین با موفقیت ساخته شد.\n";
echo "نام کاربری: admin\n";
echo "رمز عبور: admin123\n";