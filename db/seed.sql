INSERT INTO milestones (title, target_amount)
SELECT seed.title, seed.target_amount
FROM (
  VALUES
    ('Primeiros R$ 1.000 — Pé direito!', 1000),
    ('R$ 2.500 — Um quarto do caminho!', 2500),
    ('R$ 5.000 — Metade conquistada! 🎉', 5000),
    ('R$ 7.500 — Quase lá, reta final!', 7500),
    ('R$ 10.000 — META ATINGIDA! 💍✨ (Prontos para o Noivado)', 10000),
    ('Pedir a Fabíola em Noivado (2027)', 10000),
    ('Casamento Marcado (2028)', 10000)
) AS seed(title, target_amount)
WHERE NOT EXISTS (
  SELECT 1
  FROM milestones
  WHERE milestones.title = seed.title
);
