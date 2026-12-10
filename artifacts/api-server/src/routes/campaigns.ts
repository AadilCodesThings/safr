import { Router, type IRouter } from "express";
import {
  SearchCampaignsQueryParams,
  SearchCampaignsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/campaigns", (req, res) => {
  const parsed = SearchCampaignsQueryParams.safeParse(req.query);
  const query =
    (parsed.success && parsed.data.q?.trim()) || "Iraq Ramadan iftar";

  req.log.info({ query }, "Serving placeholder LaunchGood campaigns response");

  const payload = SearchCampaignsResponse.parse({
    query,
    status: "placeholder",
    campaigns: [],
    fallbackUrl: `https://www.launchgood.com/discover#!?search=${encodeURIComponent(query)}`,
    note: "LaunchGood API placeholder — live regional iftar campaigns will appear here once API keys are added to Replit Secrets.",
  });

  res.json(payload);
});

export default router;
