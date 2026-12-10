import { Router, type IRouter } from "express";
import healthRouter from "./health";
import verseRouter from "./verse";
import campaignsRouter from "./campaigns";
import storiesRouter from "./stories";

const router: IRouter = Router();

router.use(healthRouter);
router.use(verseRouter);
router.use(campaignsRouter);
router.use(storiesRouter);

export default router;
