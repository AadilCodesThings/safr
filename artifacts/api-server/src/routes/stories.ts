import { Router, type IRouter } from "express";

// Safr Stories submissions. Saved to Postgres when DATABASE_URL is set
// (provision a database in Replit). Without one, submissions are rejected with
// 503 and the app tells the family to try again later; nothing is lost silently.

const router: IRouter = Router();

type Submission = {
  name: string;
  from: string;
  now: string;
  arrived?: string;
  dish: string;
  backHome: string;
  inCanada: string;
  firstRamadan?: string;
  photo?: string; // downscaled data URL
  email: string;
  consentOwnStory: boolean;
  consentPublish: boolean;
};

const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

let ready: Promise<{ query: (q: string, p?: unknown[]) => Promise<unknown> }> | null = null;
async function getPool() {
  if (!process.env.DATABASE_URL) return null;
  if (!ready) {
    ready = (async () => {
      const { pool } = await import("@workspace/db");
      await pool.query(`CREATE TABLE IF NOT EXISTS story_submissions (
        id SERIAL PRIMARY KEY,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        status TEXT NOT NULL DEFAULT 'new',
        name TEXT NOT NULL, origin TEXT NOT NULL, now_city TEXT NOT NULL, arrived TEXT,
        dish TEXT NOT NULL, back_home TEXT NOT NULL, in_canada TEXT NOT NULL, first_ramadan TEXT,
        photo TEXT, email TEXT NOT NULL,
        consent_own_story BOOLEAN NOT NULL, consent_publish BOOLEAN NOT NULL
      )`);
      return pool;
    })();
  }
  return ready;
}

router.post("/stories", async (req, res) => {
  const b = (req.body ?? {}) as Partial<Submission>;
  const sub: Submission = {
    name: s(b.name, 80),
    from: s(b.from, 120),
    now: s(b.now, 120),
    arrived: s(b.arrived, 10) || undefined,
    dish: s(b.dish, 120),
    backHome: s(b.backHome, 3000),
    inCanada: s(b.inCanada, 3000),
    firstRamadan: s(b.firstRamadan, 3000) || undefined,
    photo: typeof b.photo === "string" && b.photo.startsWith("data:image/") ? b.photo.slice(0, 2_500_000) : undefined,
    email: s(b.email, 160),
    consentOwnStory: b.consentOwnStory === true,
    consentPublish: b.consentPublish === true,
  };
  const missing = (["name", "from", "now", "dish", "backHome", "inCanada", "email"] as const).filter((k) => !sub[k]);
  if (missing.length || !sub.consentOwnStory || !sub.consentPublish || !/^\S+@\S+\.\S+$/.test(sub.email)) {
    res.status(400).json({ ok: false, error: "Please fill in the required fields and both permissions." });
    return;
  }
  try {
    const pool = await getPool();
    if (!pool) {
      req.log.warn("Story submitted but no database is configured");
      res.status(503).json({ ok: false, error: "Stories can't be received just yet. Please try again soon." });
      return;
    }
    await pool.query(
      `INSERT INTO story_submissions (name, origin, now_city, arrived, dish, back_home, in_canada, first_ramadan, photo, email, consent_own_story, consent_publish)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [sub.name, sub.from, sub.now, sub.arrived ?? null, sub.dish, sub.backHome, sub.inCanada, sub.firstRamadan ?? null, sub.photo ?? null, sub.email, sub.consentOwnStory, sub.consentPublish],
    );
    req.log.info({ name: sub.name }, "Story submission saved");
    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "Saving story submission failed");
    res.status(500).json({ ok: false, error: "Something went wrong saving your story. Please try again." });
  }
});

export default router;
