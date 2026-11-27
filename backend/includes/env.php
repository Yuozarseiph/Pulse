<?php
function load_env(?string $path = null): void
{
  static $loaded = false;
  if ($loaded) return;
  $loaded = true;

  // backend/includes/  →  backend/.env
  $path = $path ?? dirname(__DIR__) . '/.env';
  if (!is_file($path)) return;

  $lines = file($path, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
  if (!$lines) return;

  foreach ($lines as $line) {
    $line = trim($line);
    if ($line === '' || $line[0] === '#') continue;
    $pos = strpos($line, '=');
    if ($pos === false) continue;

    $key = trim(substr($line, 0, $pos));
    $val = trim(substr($line, $pos + 1));

    if (strlen($val) >= 2) {
      $q = $val[0];
      if (($q === '"' || $q === "'") && $val[strlen($val) - 1] === $q) {
        $val = substr($val, 1, -1);
      }
    }

    if ($key === '' || getenv($key) !== false) continue;

    putenv("$key=$val");
    $_ENV[$key] = $val;
  }
}

function env(string $key, $default = null)
{
  $v = getenv($key);
  if ($v === false) $v = $_ENV[$key] ?? null;
  return $v !== null ? $v : $default;
}