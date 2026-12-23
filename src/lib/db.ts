import { Signer } from "@aws-sdk/rds-signer";
import { attachDatabasePool } from "@vercel/functions";
import { awsCredentialsProvider } from "@vercel/oidc-aws-credentials-provider";
import awsCertificates from "aws-ssl-profiles";
import { Pool, type PoolClient } from "pg";

const g = globalThis as { pool?: Pool; ready?: Promise<void> };

/**
 * On Vercel this connects to Amazon Aurora PostgreSQL with no stored password: Vercel proves who it is
 * to AWS, and AWS signs a login token that lasts 15 minutes. Locally, DATABASE_URL is enough.
 */
function connect(): Pool {
  if (process.env.DATABASE_URL) return new Pool({ connectionString: process.env.DATABASE_URL, max: 3 });
  const { PGHOST, PGPORT = "5432", PGUSER = "postgres", PGDATABASE = "postgres", AWS_REGION, AWS_ROLE_ARN } = process.env;
  if (!PGHOST || !AWS_REGION || !AWS_ROLE_ARN) throw new Error("Set DATABASE_URL, or connect an Aurora database to the Vercel project.");
  const signer = new Signer({
    hostname: PGHOST, port: Number(PGPORT), username: PGUSER, region: AWS_REGION,
    credentials: awsCredentialsProvider({ roleArn: AWS_ROLE_ARN, clientConfig: { region: AWS_REGION } }),
  });
  const pool = new Pool({
    host: PGHOST, port: Number(PGPORT), user: PGUSER, database: PGDATABASE, password: () => signer.getAuthToken(),
    ssl: awsCertificates, max: 5,
    // Aurora can pause when nobody is using it, and needs a moment to wake up.
    connectionTimeoutMillis: 45_000,
  });
  attachDatabasePool(pool);
  return pool;
}
/** Made on first use, so the app can be built without a database. */
export const db = () => (g.pool ??= connect());

const SCHEMA = `
CREATE TABLE IF NOT EXISTS imports (
  id serial PRIMARY KEY,
  filename text NOT NULL,
  file_hash text NOT NULL,
  default_source text NOT NULL,
  status text NOT NULL CHECK (status IN ('preview', 'confirmed', 'discarded', 'removed')),
  row_count int NOT NULL,
  ignored_columns text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz,
  removed_at timestamptz
);
CREATE TABLE IF NOT EXISTS raw_rows (
  import_id int NOT NULL REFERENCES imports(id),
  row_no int NOT NULL,
  raw jsonb NOT NULL,
  PRIMARY KEY (import_id, row_no)
);
CREATE TABLE IF NOT EXISTS decisions (
  id serial PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewer text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('field', 'match', 'house')),
  target text NOT NULL,
  field text,
  action text NOT NULL,
  value jsonb,
  seen jsonb NOT NULL DEFAULT '[]',
  note text NOT NULL DEFAULT ''
);
CREATE UNIQUE INDEX IF NOT EXISTS one_live_copy_of_a_file ON imports (file_hash) WHERE status = 'confirmed';
`;

export async function ready() {
  g.ready ??= tx(async (c) => {
    await c.query("SELECT pg_advisory_xact_lock(727274)");
    await c.query(SCHEMA);
  }).catch((e) => { g.ready = undefined; throw e; });
  await g.ready;
}

export async function tx<T>(work: (c: PoolClient) => Promise<T>): Promise<T> {
  const c = await db().connect();
  try {
    await c.query("BEGIN");
    const out = await work(c);
    await c.query("COMMIT");
    return out;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
