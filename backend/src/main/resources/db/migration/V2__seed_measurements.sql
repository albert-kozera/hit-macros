-- Import measurements.json (30 wierszy). Generowane skryptem, nie edytować ręcznie.
-- Źródło: measurements.json w gałęzi main (commit 43ea150).

INSERT INTO measurements (id, person, week, weight, waist, belly, thigh, chest, biceps_l, biceps_p) VALUES
    (1, 'Oliwia', 1, 69.5, 78.0, 93.0, 61.0, 97.0, 32.0, 31.0),
    (2, 'Albert', 1, 108.5, 91.0, 103.0, 71.0, 106.0, 40.0, 39.0),
    (3, 'Oliwia', 2, 66.5, NULL, NULL, NULL, NULL, NULL, NULL),
    (4, 'Oliwia', 3, 67.2, NULL, NULL, NULL, NULL, NULL, NULL),
    (5, 'Oliwia', 4, 66.9, 77.0, 91.0, 59.0, 93.0, 32.0, 31.0),
    (6, 'Oliwia', 5, 66.4, NULL, NULL, NULL, NULL, NULL, NULL),
    (7, 'Oliwia', 6, 65.5, NULL, NULL, NULL, NULL, NULL, NULL),
    (8, 'Albert', 2, 107.5, NULL, NULL, NULL, NULL, NULL, NULL),
    (9, 'Albert', 3, 107.3, NULL, NULL, NULL, NULL, NULL, NULL),
    (10, 'Albert', 4, 106.2, 87.0, 99.0, 69.0, 100.0, 40.0, 39.0),
    (11, 'Albert', 5, 104.5, NULL, NULL, NULL, NULL, NULL, NULL),
    (12, 'Albert', 6, 105.3, NULL, NULL, NULL, NULL, NULL, NULL),
    (13, 'Albert', 7, 104.7, NULL, NULL, NULL, NULL, NULL, NULL),
    (14, 'Albert', 8, 105.3, NULL, NULL, NULL, NULL, NULL, NULL),
    (15, 'Albert', 9, 104.2, NULL, NULL, NULL, NULL, NULL, NULL),
    (16, 'Albert', 10, 103.2, 87.0, 96.0, 67.0, 102.0, 40.5, 39.0),
    (17, 'Oliwia', 7, 65.8, NULL, NULL, NULL, NULL, NULL, NULL),
    (18, 'Oliwia', 8, 65.8, NULL, NULL, NULL, NULL, NULL, NULL),
    (19, 'Oliwia', 9, 65.5, NULL, NULL, NULL, NULL, NULL, NULL),
    (20, 'Oliwia', 10, 64.4, 76.0, 91.0, 57.0, 94.0, 32.0, 31.0),
    (21, 'Oliwia', 11, 63.5, NULL, NULL, NULL, NULL, NULL, NULL),
    (22, 'Oliwia', 12, 63.3, NULL, NULL, NULL, NULL, NULL, NULL),
    (23, 'Oliwia', 13, 62.8, NULL, NULL, NULL, NULL, NULL, NULL),
    (24, 'Albert', 11, 104.5, NULL, NULL, NULL, NULL, NULL, NULL),
    (25, 'Albert', 12, 102.9, NULL, NULL, NULL, NULL, NULL, NULL),
    (26, 'Albert', 13, 102.0, NULL, NULL, NULL, NULL, NULL, NULL),
    (27, 'Oliwia', 14, 63.2, NULL, NULL, NULL, NULL, NULL, NULL),
    (28, 'Oliwia', 15, 63.1, 75.0, 90.0, 57.0, 94.0, 32.0, 31.0),
    (29, 'Albert', 14, 102.2, NULL, NULL, NULL, NULL, NULL, NULL),
    (30, 'Albert', 15, 102.4, 85.0, 94.0, 66.0, 104.0, 40.0, 39.0);

-- Ustawienie sekwencji identity za największym importowanym id.
SELECT setval(pg_get_serial_sequence('measurements', 'id'), (SELECT MAX(id) FROM measurements));
