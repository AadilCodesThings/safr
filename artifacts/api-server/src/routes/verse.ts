import { Router, type IRouter } from "express";
import { GetVerseParams, GetVerseResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const VERSE_KEY_REGEX = /^\d{1,3}:\d{1,3}$/;

router.get("/verse/:key", (req, res) => {
  const parsed = GetVerseParams.safeParse(req.params);
  if (!parsed.success || !VERSE_KEY_REGEX.test(parsed.data.key)) {
    req.log.warn({ key: req.params.key }, "Invalid verse key requested");
    res.status(400).json({
      error: "Verse key must be in surah:ayah format (for example, 2:183).",
    });
    return;
  }

  const { key } = parsed.data;
  req.log.info({ key }, "Serving placeholder verse response");

  const payload = GetVerseResponse.parse({
    key,
    status: "placeholder",
    arabicText: null,
    translation: null,
    translator: null,
    note: "Quran Foundation API placeholder — scholar-reviewed Arabic text and translation will load here once API credentials are added to Replit Secrets.",
  });

  res.json(payload);
});

export default router;
