-- پاک کردن قوانین قبلی (اختیاری)
DELETE FROM `alert_rules`;

-- افزودن چند قانون نمونه
INSERT INTO `alert_rules` (`device_id`, `metric`, `operator`, `threshold`, `severity`, `cooldown_seconds`, `enabled`) VALUES
-- برای دستگاه ۱ (سنسور انبار A): دمای بالای ۳۵ درجه = خطا
(1, 'temperature', '>', 35.0, 'critical', 300, 1),
-- برای دستگاه ۴ (سنسور اتاق سرور): دمای بالای ۳۰ درجه = هشدار
(4, 'temperature', '>', 30.0, 'warning', 600, 1),
-- برای دستگاه ۵ (گلخانه ۱): رطوبت بالای ۷۰٪ = هشدار
(5, 'humidity', '>', 70.0, 'warning', 600, 1),
-- برای دستگاه ۱۲ (انبار C): دمای بالای ۲۹ درجه = هشدار
(12, 'temperature', '>', 29.0, 'warning', 300, 1);