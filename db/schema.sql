CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TYPE remote_type      AS ENUM ('onsite', 'hybrid', 'remote', 'unknown');
CREATE TYPE seniority_level  AS ENUM ('intern', 'junior', 'mid', 'senior', 'unknown');
CREATE TYPE salary_period    AS ENUM ('year', 'month', 'hour');
CREATE TYPE import_status    AS ENUM ('running', 'success', 'partial', 'failed');
CREATE TYPE user_role        AS ENUM ('user', 'admin');
CREATE TYPE alert_channel    AS ENUM ('email', 'telegram');
CREATE TYPE subscription_status AS ENUM (
  'incomplete', 'incomplete_expired', 'trialing', 'active',
  'past_due', 'canceled', 'unpaid', 'paused'
);

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TABLE sources (
  id             INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug           TEXT NOT NULL UNIQUE,
  name           TEXT NOT NULL,
  base_url       TEXT NOT NULL,
  is_active      BOOLEAN NOT NULL DEFAULT true,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE import_runs (
  id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_id        INT NOT NULL REFERENCES sources(id),
  status           import_status NOT NULL DEFAULT 'running',
  started_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at      TIMESTAMPTZ,
  fetched_count    INT NOT NULL DEFAULT 0,
  inserted_count   INT NOT NULL DEFAULT 0,
  updated_count    INT NOT NULL DEFAULT 0,
  duplicate_count  INT NOT NULL DEFAULT 0,
  error_message    TEXT
);
CREATE INDEX idx_import_runs_source_started ON import_runs (source_id, started_at DESC);

CREATE TABLE companies (
  id               INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name             TEXT NOT NULL,
  normalized_name  TEXT NOT NULL UNIQUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE job_offers (
  id                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source_id           INT NOT NULL REFERENCES sources(id),
  external_id         TEXT NOT NULL,
  company_id          INT REFERENCES companies(id),

  title               TEXT NOT NULL,
  description         TEXT,
  url                 TEXT NOT NULL,

  city                TEXT,
  region              TEXT,
  country             CHAR(2) NOT NULL DEFAULT 'ES',
  remote              remote_type NOT NULL DEFAULT 'unknown',
  seniority           seniority_level NOT NULL DEFAULT 'unknown',
  contract_type       TEXT,

  salary_min          NUMERIC(10,2),
  salary_max          NUMERIC(10,2),
  salary_period       salary_period,
  salary_currency     CHAR(3) DEFAULT 'EUR',
  salary_is_estimated BOOLEAN NOT NULL DEFAULT false,

  published_at        TIMESTAMPTZ,
  first_seen_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_seen_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_active           BOOLEAN NOT NULL DEFAULT true,

  canonical_offer_id  BIGINT REFERENCES job_offers(id) ON DELETE SET NULL,

  raw_payload         JSONB,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (source_id, external_id),
  CHECK (salary_min IS NULL OR salary_max IS NULL OR salary_min <= salary_max),
  CHECK (canonical_offer_id IS DISTINCT FROM id)
);
CREATE INDEX idx_offers_published   ON job_offers (published_at DESC);
CREATE INDEX idx_offers_filters     ON job_offers (seniority, city, remote) WHERE is_active;
CREATE INDEX idx_offers_company     ON job_offers (company_id);
CREATE INDEX idx_offers_canonical   ON job_offers (canonical_offer_id) WHERE canonical_offer_id IS NOT NULL;
CREATE INDEX idx_offers_title_trgm  ON job_offers USING gin (title gin_trgm_ops);
CREATE TRIGGER trg_offers_updated BEFORE UPDATE ON job_offers
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE technologies (
  id        INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug      TEXT NOT NULL UNIQUE,
  name      TEXT NOT NULL,
  category  TEXT NOT NULL,
  aliases   TEXT[] NOT NULL DEFAULT '{}'
);

CREATE TABLE offer_technologies (
  offer_id       BIGINT NOT NULL REFERENCES job_offers(id) ON DELETE CASCADE,
  technology_id  INT    NOT NULL REFERENCES technologies(id) ON DELETE CASCADE,
  PRIMARY KEY (offer_id, technology_id)
);
CREATE INDEX idx_offer_tech_tech ON offer_technologies (technology_id);

CREATE TABLE users (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email               TEXT NOT NULL,
  password_hash       TEXT NOT NULL,
  display_name        TEXT,
  role                user_role NOT NULL DEFAULT 'user',
  email_verified_at   TIMESTAMPTZ,
  telegram_chat_id    TEXT,
  stripe_customer_id  TEXT UNIQUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX idx_users_email_lower ON users (lower(email));
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE refresh_tokens (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash  TEXT NOT NULL UNIQUE,
  user_agent  TEXT,
  expires_at  TIMESTAMPTZ NOT NULL,
  revoked_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens (user_id);

CREATE TABLE saved_offers (
  user_id     UUID   NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  offer_id    BIGINT NOT NULL REFERENCES job_offers(id) ON DELETE CASCADE,
  note        TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, offer_id)
);

CREATE TABLE user_skills (
  user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  technology_id  INT  NOT NULL REFERENCES technologies(id) ON DELETE CASCADE,
  level          SMALLINT NOT NULL DEFAULT 1 CHECK (level BETWEEN 1 AND 5),
  PRIMARY KEY (user_id, technology_id)
);

CREATE TABLE alerts (
  id            BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  keywords      TEXT,
  city          TEXT,
  remote        remote_type,
  seniority     seniority_level,
  min_salary    NUMERIC(10,2),
  channel       alert_channel NOT NULL DEFAULT 'email',
  is_active     BOOLEAN NOT NULL DEFAULT true,
  last_sent_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_alerts_user ON alerts (user_id);
CREATE TRIGGER trg_alerts_updated BEFORE UPDATE ON alerts
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE alert_technologies (
  alert_id       BIGINT NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  technology_id  INT    NOT NULL REFERENCES technologies(id) ON DELETE CASCADE,
  PRIMARY KEY (alert_id, technology_id)
);

CREATE TABLE alert_deliveries (
  alert_id   BIGINT NOT NULL REFERENCES alerts(id) ON DELETE CASCADE,
  offer_id   BIGINT NOT NULL REFERENCES job_offers(id) ON DELETE CASCADE,
  sent_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (alert_id, offer_id)
);

CREATE TABLE subscriptions (
  id                      BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id                 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_subscription_id  TEXT NOT NULL UNIQUE,
  stripe_price_id         TEXT NOT NULL,
  status                  subscription_status NOT NULL,
  current_period_end      TIMESTAMPTZ NOT NULL,
  cancel_at_period_end    BOOLEAN NOT NULL DEFAULT false,
  canceled_at             TIMESTAMPTZ,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_subscriptions_user ON subscriptions (user_id);
CREATE TRIGGER trg_subscriptions_updated BEFORE UPDATE ON subscriptions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE TABLE stripe_events (
  id            TEXT PRIMARY KEY,
  type          TEXT NOT NULL,
  payload       JSONB NOT NULL,
  received_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at  TIMESTAMPTZ,
  error_message TEXT
);

CREATE VIEW user_plans AS
SELECT
  u.id AS user_id,
  EXISTS (
    SELECT 1 FROM subscriptions s
    WHERE s.user_id = u.id
      AND s.status IN ('active', 'trialing')
      AND s.current_period_end > now()
  ) AS is_premium
FROM users u;

INSERT INTO sources (slug, name, base_url) VALUES
  ('adzuna',   'Adzuna',   'https://api.adzuna.com/v1/api'),
  ('remotive', 'Remotive', 'https://remotive.com/api');

INSERT INTO technologies (slug, name, category, aliases) VALUES
  ('javascript', 'JavaScript', 'language',  '{javascript,js,ecmascript}'),
  ('typescript', 'TypeScript', 'language',  '{typescript,ts}'),
  ('python',     'Python',     'language',  '{python}'),
  ('java',       'Java',       'language',  '{java}'),
  ('csharp',     'C#',         'language',  '{c#,csharp,.net,dotnet}'),
  ('php',        'PHP',        'language',  '{php}'),
  ('nodejs',     'Node.js',    'runtime',   '{node,node.js,nodejs}'),
  ('react',      'React',      'framework', '{react,react.js,reactjs}'),
  ('angular',    'Angular',    'framework', '{angular}'),
  ('vue',        'Vue',        'framework', '{vue,vue.js,vuejs}'),
  ('express',    'Express',    'framework', '{express,express.js,expressjs}'),
  ('nestjs',     'NestJS',     'framework', '{nestjs,nest.js}'),
  ('spring',     'Spring',     'framework', '{spring,spring boot,springboot}'),
  ('postgresql', 'PostgreSQL', 'database',  '{postgresql,postgres}'),
  ('mysql',      'MySQL',      'database',  '{mysql}'),
  ('mongodb',    'MongoDB',    'database',  '{mongodb,mongo}'),
  ('docker',     'Docker',     'tool',      '{docker}'),
  ('git',        'Git',        'tool',      '{git,github,gitlab}'),
  ('aws',        'AWS',        'cloud',     '{aws,amazon web services}');