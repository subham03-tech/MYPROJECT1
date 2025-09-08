"use client";

import React, { useState } from "react";
import * as exifr from "exifr";

// A simple SVG icon component for the uploader
const UploadIcon = () => (
  <svg
    className="w-12 h-12 mb-4 text-indigo-300"
    stroke="currentColor"
    fill="none"
    viewBox="0 0 48 48"
    aria-hidden="true"
  >
    <path
      d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default function Page() {
  const [image, setImage] = useState<string | null>(null);
  const [takenDate, setTakenDate] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const handleUpload = async (file: File | null) => {
    if (!file) return;

    // Revoke the old object URL to prevent memory leaks
    if (image) {
      URL.revokeObjectURL(image);
    }
    
    setImage(URL.createObjectURL(file));
    setTakenDate("Processing...");

    try {
      const metadata = await exifr.parse(file, [
        "DateTimeOriginal",
        "CreateDate",
        "ModifyDate",
      ]);

      let date: Date | null = null;

      if (metadata?.DateTimeOriginal instanceof Date) {
        date = metadata.DateTimeOriginal;
      } else if (metadata?.CreateDate instanceof Date) {
        date = metadata.CreateDate;
      } else if (metadata?.ModifyDate instanceof Date) {
        date = metadata.ModifyDate;
      } else {
        date = new Date(file.lastModified);
      }

      setTakenDate(date ? date.toLocaleString() : "No date found");
    } catch (err) {
      console.error("Error reading EXIF:", err);
      // Fallback to file modified date if EXIF parsing fails
      setTakenDate(new Date(file.lastModified).toLocaleString());
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleUpload(e.target.files?.[0] || null);
  };

  // Drag and drop handlers
  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleUpload(e.dataTransfer.files?.[0] || null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-violet-100 p-4 sm:p-6">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
            Image Date Extractor
          </h1>
          <p className="mt-2 text-lg text-gray-500">
            Upload a photo to instantly find out when it was taken.
          </p>
        </header>

        {/* Upload Card */}
        <div className="bg-white/60 backdrop-blur-xl shadow-2xl shadow-indigo-200/50 rounded-2xl p-6 sm:p-8 w-full text-center">
          <label
            htmlFor="file-upload"
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`cursor-pointer flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 sm:p-12 transition-all duration-300 ease-in-out
              ${
                isDragging
                  ? "border-indigo-600 bg-indigo-100 scale-105"
                  : "border-gray-300 bg-gray-50 hover:border-indigo-400 hover:bg-indigo-50"
              }
            `}
          >
            <UploadIcon />
            <span className="text-gray-700 mb-1 text-lg font-medium">
              {isDragging ? "Drop the file here!" : "Drag & Drop or Click to Upload"}
            </span>
            <span className="text-sm text-gray-500">
              Your images are processed on your device and never uploaded.
            </span>
            <input
              id="file-upload"
              type="file"
              accept="image/jpeg, image/png, image/heic, image/tiff"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {/* Preview & Result */}
          {image && (
            <div className="mt-8 animate-fade-in">
              <img
                src={image}
                alt="Uploaded"
                className="max-h-80 mx-auto rounded-xl shadow-lg"
              />
              <div className="mt-6">
                <p className="text-gray-600 text-sm">Detected Capture Date:</p>
                <p className="mt-1 text-xl font-semibold text-gray-800 bg-indigo-100 rounded-lg py-2 px-4 inline-block">
                  {takenDate}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            ⚡ Powered by{" "}
            <a href="https://react.dev" target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600 hover:underline">
              React
            </a>{" "}
            &{" "}
            <a href="https://tailwindcss.com" target="_blank" rel="noopener noreferrer" className="font-medium text-indigo-600 hover:underline">
              Tailwind CSS
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}