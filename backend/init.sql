-- FitFlow Database Initialization

CREATE DATABASE IF NOT EXISTS fitflow;
USE fitflow;

-- Seed membership plans
INSERT INTO membership_plans (id, name, description, price, durationDays, features, isActive, maxClassesPerMonth, unlimitedClasses, createdAt, updatedAt)
VALUES 
  (UUID(), 'Basic Monthly', 'Access to all group classes', 29.99, 30, '["Group classes", "Basic support"]', true, 8, false, NOW(), NOW()),
  (UUID(), 'Premium Monthly', 'Unlimited access to all classes', 49.99, 30, '["Unlimited classes", "Priority booking", "Guest passes"]', true, 0, true, NOW(), NOW()),
  (UUID(), 'Elite Monthly', 'Full access with personal training sessions', 99.99, 30, '["Unlimited classes", "2 PT sessions", "Guest passes", "Nutrition guide"]', true, 0, true, NOW(), NOW());