<?php
require_once __DIR__ . '/db.php';

function run_simulation_step(int $ticks = 1): array
{
  $pdo = db();
  $total = ['online' => 0, 'offline' => 0, 'updates' => 0, 'alerts' => 0];

  for ($tick = 0; $tick < $ticks; $tick++) {
    $offsetSec = ($ticks - 1 - $tick) * 5;
    $now = date('Y-m-d H:i:s', time() - $offsetSec);

    $devices = $pdo->query('SELECT * FROM devices')->fetchAll();
    $result  = ['online' => 0, 'offline' => 0, 'updates' => 0, 'alerts' => 0];

    foreach ($devices as $d) {
      if ($d['status'] === 'offline') {
        if (mt_rand(1, 100) <= 10) {
          $stmt = $pdo->prepare('UPDATE devices SET status = ?, last_seen = ? WHERE id = ?');
          $stmt->execute(['online', $now, $d['id']]);
          $d['status'] = 'online';
          $d['last_seen'] = $now;
        } else {
          $result['offline']++;
          continue;
        }
      }

      $baseTemp = $d['current_temperature'] !== null ? (float)$d['current_temperature'] : mt_rand(1800, 2800) / 100;
      $baseHum  = $d['current_humidity']    !== null ? (float)$d['current_humidity']    : mt_rand(3000, 6000) / 100;

      $temp  = round($baseTemp + mt_rand(-50, 50) / 100, 2);
      $hum   = round($baseHum  + mt_rand(-100, 100) / 100, 2);
      $press = round(mt_rand(100000, 103000) / 100, 2);

      $temp = max(18.0, min(45.0, $temp));
      $hum  = max(30.0, min(80.0, $hum));

      $stmt = $pdo->prepare(
        'INSERT INTO telemetry (device_id, temperature, humidity, pressure, recorded_at)
                 VALUES (?, ?, ?, ?, ?)'
      );
      $stmt->execute([$d['id'], $temp, $hum, $press, $now]);

      $status = 'online';
      if ($temp > 40 || $hum > 75)      $status = 'error';
      elseif ($temp > 30 || $hum > 65)  $status = 'warning';

      $stmt = $pdo->prepare(
        'UPDATE devices SET current_temperature = ?, current_humidity = ?, status = ?, last_seen = ? WHERE id = ?'
      );
      $stmt->execute([$temp, $hum, $status, $now, $d['id']]);

      // --- موتور هشدار (Alert Engine) ---
      $rules = $pdo->prepare("SELECT * FROM alert_rules WHERE device_id = ? AND enabled = 1");
      $rules->execute([$d['id']]);
      $deviceRules = $rules->fetchAll();

      foreach ($deviceRules as $rule) {
        $triggered = false;
        $val = 0;

        if ($rule['metric'] === 'temperature') {
          $val = $temp;
        } elseif ($rule['metric'] === 'humidity') {
          $val = $hum;
        } elseif ($rule['metric'] === 'pressure') {
          $val = $press;
        }

        $op = $rule['operator'];
        $th = (float)$rule['threshold'];

        if ($op === '>' && $val > $th) $triggered = true;
        elseif ($op === '<' && $val < $th) $triggered = true;
        elseif ($op === '>=' && $val >= $th) $triggered = true;
        elseif ($op === '<=' && $val <= $th) $triggered = true;
        elseif ($op === '=' && $val == $th) $triggered = true;

        if ($triggered) {
          // چک کردن Cooldown (که هشدار تکراری ندهد)
          $cdStmt = $pdo->prepare(
            "SELECT created_at FROM alert_events 
                         WHERE rule_id = ? AND resolved = 0 
                         ORDER BY created_at DESC LIMIT 1"
          );
          $cdStmt->execute([$rule['id']]);
          $lastAlert = $cdStmt->fetchColumn();

          $canAlert = true;
          if ($lastAlert) {
            $lastTime = strtotime($lastAlert);
            $nowTime  = strtotime($now);
            if (($nowTime - $lastTime) < (int)$rule['cooldown_seconds']) {
              $canAlert = false;
            }
          }

          if ($canAlert) {
            // استفاده از {} برای جلوگیری از خطای متغیر با کاراکترهای خاص مثل °
            if ($rule['metric'] === 'temperature') {
              $msg = "دما از حد مجاز ({$th}°C) گذشت. مقدار فعلی: {$val}°C";
            } elseif ($rule['metric'] === 'humidity') {
              $msg = "رطوبت از حد مجاز ({$th}%) گذشت. مقدار فعلی: {$val}%";
            } else {
              $msg = "مقدار {$op} {$th} ثبت شد. مقدار فعلی: {$val}";
            }

            $ins = $pdo->prepare(
              "INSERT INTO alert_events (rule_id, device_id, message, severity, created_at)
                             VALUES (?, ?, ?, ?, ?)"
            );
            $ins->execute([$rule['id'], $d['id'], $msg, $rule['severity'], $now]);
            $result['alerts']++;
          }
        }
      }

      $result['online']++;
      $result['updates']++;
    }

    $total['online']   = $result['online'];
    $total['offline']  = $result['offline'];
    $total['updates'] += $result['updates'];
    $total['alerts']  += $result['alerts'];
  }

  $pdo->exec("DELETE FROM telemetry WHERE recorded_at < NOW() - INTERVAL 7 DAY");
  $pdo->exec("DELETE FROM alert_events WHERE resolved = 1 AND resolved_at < NOW() - INTERVAL 30 DAY");

  return $total;
}