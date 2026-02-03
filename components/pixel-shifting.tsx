'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

const PixelShiftingPage: React.FC = () => {
    // State for the uploaded image and its dimensions.
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [originalImage, setOriginalImage] = useState<HTMLImageElement | null>(
        null
    );
    const [imgWidth, setImgWidth] = useState<number>(0);
    const [imgHeight, setImgHeight] = useState<number>(0);

    // Parameters for the circle
    const [centerX, setCenterX] = useState<number>(0);
    const [centerY, setCenterY] = useState<number>(0);
    const [radius, setRadius] = useState<number>(0);

    // Processed image data URL (to show preview/download)
    const [processedDataUrl, setProcessedDataUrl] = useState<string | null>(
        null
    );

    // Handler for file input change.
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setImageFile(file);
            const reader = new FileReader();

            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    setImgWidth(img.width);
                    setImgHeight(img.height);
                    // Set default circle parameters
                    setCenterX(Math.floor(img.width / 2));
                    setCenterY(Math.floor(img.height / 2));
                    setRadius(Math.floor(Math.min(img.width, img.height) / 4));
                    setOriginalImage(img);
                };
                img.src = reader.result as string;
            };

            reader.readAsDataURL(file);
        }
    };

    // Compute brightness as the average of the R, G, and B channels.
    const computeBrightness = (pixel: number[]): number =>
        (pixel[0] + pixel[1] + pixel[2]) / 3;

    /**
     * For a given row (an array of pixels), performs the pixel‐sorting effect.
     * It scans for contiguous segments with brightness above THRESHOLD and sorts
     * them (if the very first pixel in the segment is inside the user-defined circle).
     */
    const pixelSortLine = (
        line: number[][],
        sortOrder: 'asc' | 'desc',
        maxSegmentLength: number,
        rowIndex: number,
        cx: number,
        cy: number,
        r: number,
        threshold: number
    ): number[][] => {
        let sortedLine = [...line];
        const n = line.length;
        let segmentStart: number | null = null;
        let count = 0;
        let processSegment = false;

        for (let i = 0; i < n; i++) {
            if (computeBrightness(line[i]) >= threshold) {
                if (segmentStart === null) {
                    // Start a new segment.
                    segmentStart = i;
                    count = 0;
                    // Check if the starting pixel is inside the defined circle.
                    if ((i - cx) ** 2 + (rowIndex - cy) ** 2 <= r * r) {
                        processSegment = true;
                    } else {
                        processSegment = false;
                    }
                }
                count++;
                if (count === maxSegmentLength) {
                    if (processSegment) {
                        const segment = sortedLine.slice(segmentStart, i + 1);
                        const sortedSegment = segment.sort((a, b) =>
                            sortOrder === 'asc'
                                ? computeBrightness(a) - computeBrightness(b)
                                : computeBrightness(b) - computeBrightness(a)
                        );
                        for (let j = segmentStart; j <= i; j++) {
                            sortedLine[j] = sortedSegment[j - segmentStart];
                        }
                    }
                    segmentStart = null;
                    count = 0;
                }
            } else {
                if (segmentStart !== null) {
                    if (processSegment) {
                        const segment = sortedLine.slice(segmentStart, i);
                        const sortedSegment = segment.sort((a, b) =>
                            sortOrder === 'asc'
                                ? computeBrightness(a) - computeBrightness(b)
                                : computeBrightness(b) - computeBrightness(a)
                        );
                        for (let j = segmentStart; j < i; j++) {
                            sortedLine[j] = sortedSegment[j - segmentStart];
                        }
                    }
                    segmentStart = null;
                    count = 0;
                }
            }
        }
        // Process any remaining segment at the end of the row.
        if (segmentStart !== null && processSegment) {
            const segment = sortedLine.slice(segmentStart, n);
            const sortedSegment = segment.sort((a, b) =>
                sortOrder === 'asc'
                    ? computeBrightness(a) - computeBrightness(b)
                    : computeBrightness(b) - computeBrightness(a)
            );
            for (let j = segmentStart; j < n; j++) {
                sortedLine[j] = sortedSegment[j - segmentStart];
            }
        }
        return sortedLine;
    };

    // Return a random integer between min and max (inclusive).
    const getRandomInt = (min: number, max: number) =>
        Math.floor(Math.random() * (max - min + 1)) + min;

    /**
     * Processes the original image by applying the pixel-shifting effect row-by-row.
     * For each row, a random maximum segment length is chosen and each contiguous segment
     * with brightness above THRESHOLD will be sorted if its starting pixel is within the circle.
     * A circle overlay is drawn on top for visualization.
     */
    const processImage = () => {
        if (!originalImage) return;

        // Create an offscreen canvas and draw the image.
        const canvas = document.createElement('canvas');
        canvas.width = originalImage.width;
        canvas.height = originalImage.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(originalImage, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const width = canvas.width;
        const height = canvas.height;

        const THRESHOLD = 110;
        const MIN_SEGMENT_LENGTH = 500;
        const MAX_SEGMENT_LENGTH = 1000;
        const sortOrder: 'asc' = 'asc';

        // Process each row horizontally.
        for (let y = 0; y < height; y++) {
            const maxSeg = getRandomInt(MIN_SEGMENT_LENGTH, MAX_SEGMENT_LENGTH);
            let rowPixels: number[][] = [];
            const rowStart = y * width * 4;
            for (let x = 0; x < width; x++) {
                const idx = rowStart + x * 4;
                // Each pixel is represented as [R, G, B, A].
                rowPixels.push([
                    data[idx],
                    data[idx + 1],
                    data[idx + 2],
                    data[idx + 3],
                ]);
            }

            const newRow = pixelSortLine(
                rowPixels,
                sortOrder,
                maxSeg,
                y,
                centerX,
                centerY,
                radius,
                THRESHOLD
            );

            // Write the modified row back to the image data.
            for (let x = 0; x < width; x++) {
                const idx = rowStart + x * 4;
                const pixel = newRow[x];
                data[idx] = pixel[0];
                data[idx + 1] = pixel[1];
                data[idx + 2] = pixel[2];
                data[idx + 3] = pixel[3];
            }
        }

        ctx.putImageData(imageData, 0, 0);

        // Draw a green circle overlay for visualization.
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
        ctx.strokeStyle = 'green';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Update the processed image preview.
        const newDataUrl = canvas.toDataURL('image/png');
        setProcessedDataUrl(newDataUrl);
    };

    // Reprocess the image when the parameters change.
    useEffect(() => {
        if (originalImage) {
            processImage();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [originalImage, centerX, centerY, radius]);

    return (
        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">Pixel Shifting Effect</h1>
            {/* Image Upload */}
            <div className="mb-4">
                <label className="block mb-2 font-medium">Upload Image:</label>
                <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="border p-2"
                />
            </div>

            {/* Controls & Preview (only shown when an image is loaded) */}
            {originalImage && (
                <>
                    <div className="mb-4 space-y-4">
                        <div>
                            <label className="block font-medium">
                                Center X: <span>{centerX}</span>
                            </label>
                            <Slider
                                value={[centerX]}
                                onValueChange={(val: number[]) =>
                                    setCenterX(val[0])
                                }
                                max={imgWidth}
                                step={1}
                                className="w-full"
                            />
                        </div>
                        <div>
                            <label className="block font-medium">
                                Center Y: <span>{centerY}</span>
                            </label>
                            <Slider
                                value={[centerY]}
                                onValueChange={(val: number[]) =>
                                    setCenterY(val[0])
                                }
                                max={imgHeight}
                                step={1}
                                className="w-full"
                            />
                        </div>
                        <div>
                            <label className="block font-medium">
                                Radius: <span>{radius}</span>
                            </label>
                            <Slider
                                value={[radius]}
                                onValueChange={(val: number[]) =>
                                    setRadius(val[0])
                                }
                                max={Math.max(imgWidth, imgHeight)}
                                step={1}
                                className="w-full"
                            />
                        </div>
                    </div>

                    <div className="mb-4 flex items-center space-x-4">
                        <Button onClick={processImage}>Process Image</Button>
                        {processedDataUrl && (
                            <a href={processedDataUrl} download="output.png">
                                <Button variant="secondary">
                                    Download Processed Image
                                </Button>
                            </a>
                        )}
                    </div>

                    {processedDataUrl && (
                        <div>
                            <img
                                src={processedDataUrl}
                                alt="Processed Output"
                                className="max-w-full border max-h-[75vh]"
                            />
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default PixelShiftingPage;
