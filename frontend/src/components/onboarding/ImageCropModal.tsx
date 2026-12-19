"use client";

import { useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { Minus, Plus, Loader2 } from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogTitle,
    DialogDescription
} from "@/components/ui/dialog";

import getCroppedImage from "@/lib/imageCrop";

interface Props {
    image: string;
    open: boolean;
    onClose: () => void;
    onSave: (image: Blob) => void;
}

export default function ImageCropModal({
    image,
    open,
    onClose,
    onSave
}: Props) {

    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedArea, setCroppedArea] = useState<Area | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSave = async () => {

        if (!croppedArea) return;

        setLoading(true);
        setError("");

        try {
            const result = await getCroppedImage(
                image,
                croppedArea
            );

            onSave(result);

        } catch {
            setError("Unable to crop image. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(value) => {
                if (!value && !loading) onClose();
            }}
        >
            <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl bg-white p-6 sm:max-w-[440px]">

                <div className="text-center">

                    <DialogTitle className="text-xl font-semibold">
                        Crop your photo
                    </DialogTitle>

                    <DialogDescription className="mt-2 text-sm">
                        Adjust your photo to fit your profile.
                    </DialogDescription>

                </div>

                <div className="relative h-[300px] w-full overflow-hidden rounded-lg bg-neutral-900">

                    <Cropper
                        image={image}
                        crop={crop}
                        zoom={zoom}
                        aspect={1}
                        cropShape="round"
                        showGrid={false}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={(_, pixels) =>
                            setCroppedArea(pixels)
                        }
                    />

                </div>

                {/* Zoom controls */}
                <div className="flex items-center gap-4">

                    <button
                        type="button"
                        aria-label="Zoom out"
                        onClick={() =>
                            setZoom(z => Math.max(1, z - 0.1))
                        }
                    >
                        <Minus size={18} />
                    </button>

                    <input
                        type="range"
                        aria-label="Photo zoom"
                        min={1}
                        max={3}
                        step={0.01}
                        value={zoom}
                        onChange={e =>
                            setZoom(Number(e.target.value))
                        }
                        className="w-full accent-neutral-900"
                    />

                    <button
                        type="button"
                        aria-label="Zoom in"
                        onClick={() =>
                            setZoom(z => Math.min(3, z + 0.1))
                        }
                    >
                        <Plus size={18} />
                    </button>

                </div>

                {error && (
                    <p className="text-xs text-red-500">
                        {error}
                    </p>
                )}

                <div className="grid grid-cols-2 gap-3">

                    <button
                        type="button"
                        disabled={loading}
                        onClick={onClose}
                        className="h-11 rounded-md border border-neutral-200 text-sm"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        disabled={loading || !croppedArea}
                        onClick={handleSave}
                        className="flex h-11 items-center justify-center rounded-md bg-neutral-900 text-sm text-white disabled:opacity-50"
                    >
                        {loading
                            ? <Loader2 className="animate-spin" size={18} />
                            : "Save Photo"}
                    </button>

                </div>

            </DialogContent>
        </Dialog>
    );
}