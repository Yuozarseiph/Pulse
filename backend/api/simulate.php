<?php
require_once __DIR__ . '/../includes/simulator.php';
require_once __DIR__ . '/../includes/response.php';
require_once __DIR__ . '/../includes/env.php';

load_env();

$key      = $_GET['key'] ?? '';
$expected = env('SIMULATOR_KEY');

if (!$expected || $key !== $expected) {
  json_err('Unauthorized', 401);
}

$ticks = isset($_GET['ticks']) ? max(1, min(60, (int)$_GET['ticks'])) : 1;

$res = run_simulation_step($ticks);
$res['ticks'] = $ticks;
json_ok($res);