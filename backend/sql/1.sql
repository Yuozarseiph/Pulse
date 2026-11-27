ALTER TABLE devices 
MODIFY COLUMN status ENUM('online','offline','warning','error') NOT NULL DEFAULT 'offline';