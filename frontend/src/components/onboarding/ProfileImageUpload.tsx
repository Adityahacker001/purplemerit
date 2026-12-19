"use client";

import { useState, useRef, useEffect } from "react";
import { Camera, UserRound } from "lucide-react";
import ImageCropModal from "./ImageCropModal";

interface Props {
    onChange: (image: Blob) => void;
}

export default function ProfileImageUpload({ onChange }: Props) {

    const inputRef = useRef<HTMLInputElement>(null);

    const [source, setSource] = useState("");
    const [preview, setPreview] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            if (source) URL.revokeObjectURL(source);
        };
    }, [source]);

    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const handleSelect = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {

        const file = e.target.files?.[0];

        e.target.value = "";
        setError("");

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Please select a JPG, PNG or WEBP image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("Image size must be less than 5 MB.");
            return;
        }

        setSource(URL.createObjectURL(file));
    };

    const handleSave = (image: Blob) => {

        setPreview(URL.createObjectURL(image));
        onChange(image);
        setSource("");
    };

    return (
        <div className="flex flex-col items-center gap-3">

            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleSelect}
                className="hidden"
            />

            <div className="relative">

                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-neutral-100">

                    {preview ? (
                        <img
                            src={preview}
                            alt="Profile photo preview"
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <UserRound
                            size={42}
                            className="text-neutral-400"
                        />
                    )}

                </div>

                <button
                    type="button"
                    aria-label="Select profile photo"
                    onClick={() => inputRef.current?.click()}
                    className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-neutral-900 text-white"
                >
                    <Camera size={15} />
                </button>

            </div>

            <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-xs text-neutral-500 hover:text-black"
            >
                {preview ? "Change photo" : "Upload a profile photo"}
            </button>

            {error && (
                <p className="text-center text-xs text-red-500">
                    {error}
                </p>
            )}

            {source && (
                <ImageCropModal
                    image={source}
                    open={true}
                    onClose={() => setSource("")}
                    onSave={handleSave}
                />
            )}

        </div>
    );
}