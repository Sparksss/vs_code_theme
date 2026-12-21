-- Expired holds per merchant
SELECT m.name, COUNT(*) AS total, SUM(p.amount) AS amount
FROM payments p
JOIN merchants m ON m.id = p.merchant_id
WHERE p.status = 'HOLD'
  AND p.amount > 5000
GROUP BY m.name
ORDER BY total DESC;

CREATE TABLE holds (
    id BIGINT PRIMARY KEY,
    note VARCHAR(64) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

UPDATE holds SET note = 'released' WHERE id = 42;
