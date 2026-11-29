-- Person-based model (see CLAUDE.md, "A person is not a name").
-- A person is a body being measured; a user account is a login that points to one person.
-- Identifiers are UUIDs. Measurements belong to a person, never to a name.
--
-- V3 was deployed with zero accounts, so users and household_invites are recreated here.

CREATE TABLE persons (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    household_id BIGINT NOT NULL REFERENCES households (id) ON DELETE CASCADE,
    display_name VARCHAR(40) NOT NULL,
    -- Start data (Oliwia, Albert) can be taken over by a new account; see HouseholdService.claim.
    claimable    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO persons (household_id, display_name, claimable)
VALUES (1, 'Oliwia', TRUE), (1, 'Albert', TRUE);

-- Re-point existing measurements from the name label to the person id.
ALTER TABLE measurements ADD COLUMN person_id UUID REFERENCES persons (id);
UPDATE measurements m
SET person_id = p.id
FROM persons p
WHERE p.household_id = 1 AND p.display_name = m.person;
ALTER TABLE measurements ALTER COLUMN person_id SET NOT NULL;

ALTER TABLE measurements DROP CONSTRAINT uq_measurements_household_person_week;
ALTER TABLE measurements DROP COLUMN household_id;
ALTER TABLE measurements DROP COLUMN person;
ALTER TABLE measurements ADD CONSTRAINT uq_measurements_person_week UNIQUE (person_id, week);

DROP TABLE household_invites;
DROP TABLE users;

CREATE TABLE users (
    id            UUID PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(100) NOT NULL,
    display_name  VARCHAR(40)  NOT NULL,
    role          VARCHAR(10)  NOT NULL DEFAULT 'USER' CHECK (role IN ('USER', 'ADMIN')),
    person_id     UUID NOT NULL UNIQUE REFERENCES persons (id),
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE household_invites (
    code         VARCHAR(16) PRIMARY KEY,
    household_id BIGINT NOT NULL REFERENCES households (id) ON DELETE CASCADE,
    created_by   UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    expires_at   TIMESTAMPTZ NOT NULL
);
