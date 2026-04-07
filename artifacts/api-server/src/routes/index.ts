import { Router, type IRouter } from "express";
import healthRouter from "./health";
import grievancesRouter from "./grievances";
import groundwaterRouter from "./groundwater";
import platformStatsRouter from "./platform";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/grievances", grievancesRouter);
router.use("/groundwater", groundwaterRouter);
router.use("/stats", platformStatsRouter);

export default router;
