USE health;

INSERT INTO habits (name, description) VALUES
('Drink 2L water', 'Track daily water intake'),
('Walk 10,000 steps', 'Daily walking goal'),
('Sleep 8 hours', 'Sleep duration target');

INSERT INTO habit_logs (habit_id, log_date, notes) VALUES
(1, '2025-01-01', 'Managed 2.1L'),
(1, '2025-01-02', 'Only 1.5L'),
(2, '2025-01-01', '12,000 steps'),
(3, '2025-01-01', 'Slept 7.5 hours');
