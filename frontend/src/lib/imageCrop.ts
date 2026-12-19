import type { Area } from "react-easy-crop";

const createImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {

        const image = new Image();

        image.onload = () => resolve(image);
        image.onerror = reject;

        image.src = url;
    });
};

export default async function getCroppedImage(
    imageSrc: string,
    pixelCrop: Area
): Promise<Blob> {

    const image = await createImage(imageSrc);

    const canvas = document.createElement("canvas");

    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");

    if (!ctx) {
        throw new Error("Canvas is not supported.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 512, 512);

    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        512,
        512
    );

    return new Promise((resolve, reject) => {

        canvas.toBlob(
            (blob) => {

                if (!blob) {
                    reject(new Error("Image cropping failed."));
                    return;
                }

                resolve(blob);
            },
            "image/jpeg",
            0.9
        );
    });
}