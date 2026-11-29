-- Account settings: each person has a colour chosen by its owner;
-- each account has its own theme and the side of its own column in the tables.
ALTER TABLE persons ADD COLUMN color VARCHAR(20) NOT NULL DEFAULT 'violet';
ALTER TABLE users ADD COLUMN theme VARCHAR(20) NOT NULL DEFAULT 'light';
ALTER TABLE users ADD COLUMN column_order VARCHAR(10) NOT NULL DEFAULT 'OWN_LEFT' CHECK (column_order IN ('OWN_LEFT', 'OWN_RIGHT'));
