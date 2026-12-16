import express from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { authenticateToken, isAdmin } from "../../middlewares/authMiddleware";
import {
  dynamicUpload,
  s3UploaderMiddleware,
} from "../../middlewares/s3FileUploadMiddleware";
import { WebsiteHeroController } from "./websiteHero.controller";

const {
  createHero,
  getAllHeroes,
  getPublicHero,
  getHeroById,
  updateHeroById,
  deleteHeroById,
} = WebsiteHeroController;

const router = express.Router();

router
  .get("/public", asyncHandler(getPublicHero))
  .get("/", authenticateToken, isAdmin, asyncHandler(getAllHeroes))
  .get("/:id", authenticateToken, isAdmin, asyncHandler(getHeroById))
  .post(
    "/",
    authenticateToken,
    isAdmin,
    dynamicUpload([{ name: "image", maxCount: 1 }]),
    s3UploaderMiddleware("website-hero"),
    asyncHandler(createHero)
  )
  .put(
    "/:id",
    authenticateToken,
    isAdmin,
    dynamicUpload([{ name: "image", maxCount: 1 }]),
    s3UploaderMiddleware("website-hero"),
    asyncHandler(updateHeroById)
  )
  .delete("/:id", authenticateToken, isAdmin, asyncHandler(deleteHeroById));

export default router;
