<?php

use PHPUnit\Framework\TestCase;

class SimulatorTest extends TestCase
{
  public function test_simulation_returns_correct_structure()
  {
    // این تست به دیتابیس واقعی وصل می‌شود (Integration Test)
    // در محیط واقعی بهتر است یک دیتابیس تست جداگانه بسازید
    require_once __DIR__ . '/../includes/simulator.php';

    $result = run_simulation_step(1);

    $this->assertIsArray($result);
    $this->assertArrayHasKey('online', $result);
    $this->assertArrayHasKey('offline', $result);
    $this->assertArrayHasKey('updates', $result);
    $this->assertGreaterThanOrEqual(0, $result['updates']);
  }
}