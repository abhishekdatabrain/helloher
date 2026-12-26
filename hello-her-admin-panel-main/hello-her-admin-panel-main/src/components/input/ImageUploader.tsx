"use client";

import Image from "next/image";
import ReactDOM from "react-dom";
import { toast } from "react-toastify";
import { Patch } from "@/hooks/apiUtils";
import { IoCloudUpload } from "react-icons/io5";
import React, { FC, useState, useRef, useEffect } from "react";
import { formatCompactNumber } from "@/hooks/general";

interface SingleImageUploaderProps {
  field: {
    name: string;
    label: string;
    value?: string;
    required?: boolean;
  };
  setFormData: (newState: any) => void; // Function to update parent state
}

const SingleImageUploader: FC<SingleImageUploaderProps> = ({
  field,
  setFormData,
}) => {
  const fieldname = field?.name;
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(
    field.value ?? null
  );
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  const openPreview = () => {
    setZoom(1);
    setRotation(0);
    setIsPreviewOpen(true);
  };

  const closePreview = () => {
    setIsPreviewOpen(false);
  };

  useEffect(() => {
    if (!isPreviewOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closePreview();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPreviewOpen]);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      const maxSizeInBytes = 1024 * 1024 * 5; // 5 MB
      const validTypes = ["image/png", "image/jpeg", "image/jpg"];

      if (file.size > maxSizeInBytes) {
        return toast.warn(
          "File size exceeds 5 MB. Please select a smaller file." + formatCompactNumber(file.size / 1024)
        );
      }

      if (!validTypes.includes(file.type)) {
        return toast.warn(
          "Invalid file type. Please select a PNG, JPG, or JPEG image."
        );
      }

      const imageUrl = URL.createObjectURL(file);
      setSelectedImage(imageUrl);

      const obj = fieldname ? { [fieldname]: file } : { imageUrl: file };
      setFormData((prev: any) => ({ ...prev, ...obj }));
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Clear file input
    }
    // Clear the state in the parent component
    const obj = fieldname ? { [fieldname]: null } : { imageUrl: null };
    setFormData((prev: any) => ({ ...prev, ...obj }));
  };

  const deleteSelectedImages = async (folderName: string, fileName: string) => {
    try {
      if (!fileName || !folderName) return toast.warn("Something went wrong!");
      await Patch("/api/product/image", {
        folderId: folderName,
        filename: fileName,
      });
    } catch (error) {
      console.log("Failed to Delete images: " + error);
    }
  };

  const deleteImageOnHover = async (image: string) => {
    const parts = new URL(image).pathname.split("/").filter(Boolean);
    const folder = parts[parts.length - 2];
    const filename = parts[parts.length - 1];
    await deleteSelectedImages(folder, filename);
  };

  return (
    <div className="flex flex-col justify-start space-y-2">
      <label
        htmlFor={field.name}
        className="block font-medium text-base text-gray-700"
      >
        {field.label}
        {field.required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="file"
        accept="image/*"
        onChange={handleImageChange}
        ref={fileInputRef}
        className="hidden"
      />
      <div
        onClick={() => {
          if (selectedImage) {
            openPreview();
          } else {
            fileInputRef.current?.click();
          }
        }}
        className={`relative group flex flex-col justify-start w-full bg-white h-48 border-2 border-dashed rounded-xl cursor-pointer hover:border-primary transition ${selectedImage ? "border-primary" : "border-gray-300"
          }`}
      >
        {selectedImage ? (
          <>
            <Image
              width={400}
              height={240}
              unoptimized
              alt={field.label || "Selected"}
              src={selectedImage}
              className="w-full h-full object-contain rounded-xl p-1"
            />
            <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-between gap-2">
              <span className="bg-black/65 text-white text-[11px] font-medium px-2.5 py-1 rounded-md opacity-0 group-hover:opacity-100 transition">
                Click to View
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
                className="pointer-events-auto bg-white/95 hover:bg-primary hover:text-white text-gray-800 border border-gray-300 text-[11px] font-semibold px-2.5 py-1 rounded-md shadow-sm transition"
              >
                Change
              </button>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation(); // Prevent triggering preview or file input
                if (
                  selectedImage.includes("upload") &&
                  field.name === "coverImage"
                ) {
                  handleRemoveImage();
                  deleteImageOnHover(selectedImage);
                } else handleRemoveImage();
              }}
              className="absolute -top-3 -right-3 bg-red-500 text-white w-7 h-7 flex justify-center items-center aspect-square rounded-full p-1 hover:bg-primary transition-all duration-200 ease-linear"
            >
              ✕
            </button>
          </>
        ) : (
          <div className="flex flex-col justify-center items-center h-full text-gray-600">
            <h2 className="text-black-400 font-bold">Files Types We Accept</h2>
            <p className="text-gray-600 text-xs py-2">
              JPG, JPEG, PNG (Max file size: 5MB)
            </p>
            <span>
              <IoCloudUpload size={50} className="text-gray-500" />
            </span>
            <span className="text-gray-700">Click to upload</span>
          </div>
        )}
      </div>

      {isPreviewOpen &&
        selectedImage &&
        typeof document !== "undefined" &&
        ReactDOM.createPortal(
          <div
            onClick={(e) => {
              e.stopPropagation();
              closePreview();
            }}
            className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full overflow-hidden flex flex-col"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-gray-200 bg-gray-50">
                <h3 className="text-sm sm:text-base font-semibold text-gray-800">
                  {field.label || "Image Preview"}
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                    className="px-2.5 py-1 text-xs font-semibold rounded-md border border-gray-300 bg-white hover:bg-gray-100 text-gray-700"
                  >
                    -
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setRotation(0);
                    }}
                    className="px-2.5 py-1 text-xs font-semibold rounded-md border border-gray-300 bg-white hover:bg-gray-100 text-gray-700"
                    title="Reset zoom & rotation"
                  >
                    {Math.round(zoom * 100)}%
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
                    className="px-2.5 py-1 text-xs font-semibold rounded-md border border-gray-300 bg-white hover:bg-gray-100 text-gray-700"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="px-2.5 py-1 text-xs font-semibold rounded-md border border-gray-300 bg-white hover:bg-gray-100 text-gray-700"
                  >
                    Rotate
                  </button>
                  <a
                    href={selectedImage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 text-xs font-semibold rounded-md border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700"
                  >
                    Open
                  </a>
                  <button
                    type="button"
                    onClick={closePreview}
                    aria-label="Close preview"
                    className="ml-1 w-7 h-7 flex items-center justify-center rounded-full bg-red-500 hover:bg-red-600 text-white text-xs font-bold"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="bg-slate-900/95 flex items-center justify-center overflow-auto p-4 h-[75vh]">
                <img
                  src={selectedImage}
                  alt={field.label || "Preview"}
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    transition: "transform 150ms ease",
                  }}
                  className="max-h-full max-w-full object-contain select-none rounded"
                />
              </div>
            </div>
          </div>,
          document.getElementById("modal-root") || document.body
        )}
    </div>
  );
};

export default SingleImageUploader;
