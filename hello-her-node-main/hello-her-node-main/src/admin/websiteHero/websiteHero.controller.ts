import mongoose from "mongoose";
import { NextFunction, Request, Response } from "express";
import ApiError from "../../utils/ApiError";
import ApiResponse from "../../utils/ApiResponse";
import { deleteFromS3 } from "../../config/s3Uploader";
import { CommonService } from "../../services/common.services";
import WebsiteHeroModel from "../../modals/websiteHero.model";

const allowedStates = ["active", "inactive"];
const WebsiteHeroService = new CommonService(WebsiteHeroModel);

const resolveUploadUrl = (value: any): string => {
  if (!value) return "";
  return value.url || value.location || value.path || "";
};

const getUploadedImageUrl = (req: Request): string => {
  const bodyImage = req?.body?.image;
  const fileFromBody = Array.isArray(bodyImage) ? bodyImage[0] : bodyImage;
  const fileFromFiles = (
    req.files as Record<string, Express.Multer.File[]> | undefined
  )?.image?.[0];

  return resolveUploadUrl(fileFromBody) || resolveUploadUrl(fileFromFiles);
};

const extractImageUrl = async (input: any, existing: string): Promise<string> => {
  if (!input || (Array.isArray(input) && input.length === 0)) {
    return existing || "";
  }
  if (Array.isArray(input) && input.length > 0) {
    const newUrl = resolveUploadUrl(input[0]);
    if (existing && newUrl && existing !== newUrl && existing.includes(".com/")) {
      const s3Key = existing.split(".com/")[1];
      if (s3Key) await deleteFromS3(s3Key);
    }
    return newUrl || existing || "";
  }
  if (typeof input === "string") return input;
  return existing || "";
};

const normalizeHeroPayload = (body: Record<string, any>) => {
  const payload: Record<string, any> = {};
  const stringFields = [
    "title",
    "tagline",
    "description",
    "primaryButtonText",
    "primaryButtonUrl",
    "secondaryButtonText",
    "secondaryButtonUrl",
  ];

  for (const field of stringFields) {
    if (body[field] !== undefined) {
      payload[field] = String(body[field]).trim();
    }
  }

  if (body.isActive !== undefined) {
    payload.isActive = String(body.isActive).trim().toLowerCase();
  }

  return payload;
};

export class WebsiteHeroController {
  static async createHero(req: Request, res: Response, next: NextFunction) {
    try {
      const payload = normalizeHeroPayload(req.body);
      const image = getUploadedImageUrl(req);

      if (!payload.title) {
        return res
          .status(400)
          .json(new ApiError(400, "Hero title is required."));
      }
      if (!payload.description) {
        return res
          .status(400)
          .json(new ApiError(400, "Hero description is required."));
      }
      if (payload.isActive && !allowedStates.includes(payload.isActive)) {
        return res
          .status(400)
          .json(new ApiError(400, "Invalid isActive value."));
      }

      const isActive = payload.isActive || "active";
      if (isActive === "active") {
        await WebsiteHeroModel.updateMany(
          { isActive: "active" },
          { $set: { isActive: "inactive" } }
        );
      }

      const result = await WebsiteHeroService.create({
        ...payload,
        isActive,
        ...(image ? { image } : {}),
      });

      if (!result) {
        return res
          .status(400)
          .json(new ApiError(400, "Failed to create website hero"));
      }

      return res
        .status(201)
        .json(new ApiResponse(201, result, "Created successfully"));
    } catch (err) {
      next(err);
    }
  }

  static async getAllHeroes(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await WebsiteHeroService.getAll(req.query);
      return res
        .status(200)
        .json(new ApiResponse(200, result, "Data fetched successfully"));
    } catch (err) {
      next(err);
    }
  }

  static async getPublicHero(
    _req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const hero = await WebsiteHeroModel.findOne({ isActive: "active" })
        .sort({ updatedAt: -1 })
        .lean();

      return res
        .status(200)
        .json(new ApiResponse(200, hero || null, "Data fetched successfully"));
    } catch (err) {
      next(err);
    }
  }

  static async getHeroById(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await WebsiteHeroService.getById(req.params.id);
      if (!result) {
        return res
          .status(404)
          .json(new ApiError(404, "Website hero not found"));
      }
      return res
        .status(200)
        .json(new ApiResponse(200, result, "Data fetched successfully"));
    } catch (err) {
      next(err);
    }
  }

  static async updateHeroById(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const id = req.params.id;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res
          .status(400)
          .json(new ApiError(400, "Invalid website hero ID"));
      }

      const record = await WebsiteHeroService.getById(id);
      if (!record) {
        return res
          .status(404)
          .json(new ApiError(404, "Website hero not found."));
      }

      const payload = normalizeHeroPayload(req.body);
      if (payload.isActive && !allowedStates.includes(payload.isActive)) {
        return res
          .status(400)
          .json(new ApiError(400, "Invalid isActive value."));
      }

      const uploadedImage = getUploadedImageUrl(req);
      let finalImage = (record.image as string) || "";
      if (req?.body?.image) {
        finalImage = await extractImageUrl(req.body.image, finalImage);
      } else if (uploadedImage) {
        if (finalImage && finalImage !== uploadedImage && finalImage.includes(".com/")) {
          const s3Key = finalImage.split(".com/")[1];
          if (s3Key) await deleteFromS3(s3Key);
        }
        finalImage = uploadedImage;
      }

      if (payload.isActive === "active") {
        await WebsiteHeroModel.updateMany(
          { _id: { $ne: id }, isActive: "active" },
          { $set: { isActive: "inactive" } }
        );
      }

      const result = await WebsiteHeroService.updateById(id, {
        ...payload,
        image: finalImage,
      });

      if (!result) {
        return res
          .status(404)
          .json(new ApiError(404, "Failed to update website hero"));
      }

      return res
        .status(200)
        .json(new ApiResponse(200, result, "Updated successfully"));
    } catch (err) {
      next(err);
    }
  }

  static async deleteHeroById(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const record = await WebsiteHeroService.getById(req.params.id);
      if (!record) {
        return res
          .status(404)
          .json(new ApiError(404, "Website hero not found"));
      }

      const result = await WebsiteHeroService.deleteById(req.params.id);
      if (!result) {
        return res
          .status(404)
          .json(new ApiError(404, "Failed to delete website hero"));
      }

      const existingImage = (record.image as string) || "";
      if (existingImage && existingImage.includes(".com/")) {
        const s3Key = existingImage.split(".com/")[1];
        if (s3Key) await deleteFromS3(s3Key);
      }

      return res
        .status(200)
        .json(new ApiResponse(200, result, "Deleted successfully"));
    } catch (err) {
      next(err);
    }
  }
}
