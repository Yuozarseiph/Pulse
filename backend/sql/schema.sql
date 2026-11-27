CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','viewer') NOT NULL DEFAULT 'viewer',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE devices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(100) DEFAULT NULL,
  status ENUM('online','offline','warning') NOT NULL DEFAULT 'offline',
  last_seen TIMESTAMP NULL DEFAULT NULL,
  current_temperature DECIMAL(5,2) DEFAULT NULL,
  current_humidity DECIMAL(5,2) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE telemetry (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  device_id INT NOT NULL,
  temperature DECIMAL(5,2) DEFAULT NULL,
  humidity DECIMAL(5,2) DEFAULT NULL,
  pressure DECIMAL(7,2) DEFAULT NULL,
  recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tel_device FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
  INDEX idx_tel_device_time (device_id, recorded_at)
) ENGINE=InnoDB;

CREATE TABLE alert_rules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id INT NOT NULL,
  metric ENUM('temperature','humidity','pressure','offline') NOT NULL,
  operator ENUM('>','<','>=','<=','=') NOT NULL,
  threshold DECIMAL(7,2) DEFAULT NULL,
  severity ENUM('critical','warning','info') NOT NULL DEFAULT 'warning',
  cooldown_seconds INT NOT NULL DEFAULT 300,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rules_device FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE alert_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  rule_id INT DEFAULT NULL,
  device_id INT NOT NULL,
  message VARCHAR(255) NOT NULL,
  severity ENUM('critical','warning','info') NOT NULL,
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  resolved_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_events_device FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
  CONSTRAINT fk_events_rule FOREIGN KEY (rule_id) REFERENCES alert_rules(id) ON DELETE SET NULL,
  INDEX idx_events_resolved (resolved, created_at)
) ENGINE=InnoDB;