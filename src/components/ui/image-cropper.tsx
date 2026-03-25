import { useState, useRef, useCallback } from "react";
import ReactCrop, { type Crop, type PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const RATIOS = [
  { label: "16:9 (Banner)", value: 16 / 9 },
  { label: "4:3 (Content)", value: 4 / 3 },
  { label: "1:1 (Square)", value: 1 },
  { label: "3:2 (Blog)", value: 3 / 2 },
  { label: "Free", value: 0 },
];

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  imageSrc: string;
  onCropComplete: (blob: Blob) => void;
};

export function ImageCropper({ open, onOpenChange, imageSrc, onCropComplete }: Props) {
  const [crop, setCrop] = useState<Crop>({ unit: "%", x: 10, y: 10, width: 80, height: 80 });
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const [aspect, setAspect] = useState<number | undefined>(16 / 9);
  const imgRef = useRef<HTMLImageElement>(null);

  const handleDone = useCallback(async () => {
    if (!completedCrop || !imgRef.current) return;
    const canvas = document.createElement("canvas");
    const img = imgRef.current;
    const scaleX = img.naturalWidth / img.width;
    const scaleY = img.naturalHeight / img.height;
    canvas.width = completedCrop.width * scaleX;
    canvas.height = completedCrop.height * scaleY;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(
      img,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0, 0,
      canvas.width,
      canvas.height
    );
    canvas.toBlob(blob => {
      if (blob) {
        onCropComplete(blob);
        onOpenChange(false);
      }
    }, "image/jpeg", 0.9);
  }, [completedCrop, onCropComplete, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Crop Image</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div>
            <Label className="text-sm mb-2 block">Aspect Ratio</Label>
            <div className="flex flex-wrap gap-2">
              {RATIOS.map(r => (
                <Button
                  key={r.label}
                  type="button"
                  size="sm"
                  variant={aspect === r.value || (r.value === 0 && !aspect) ? "default" : "outline"}
                  onClick={() => setAspect(r.value || undefined)}
                >
                  {r.label}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex justify-center">
            <ReactCrop
              crop={crop}
              onChange={c => setCrop(c)}
              onComplete={c => setCompletedCrop(c)}
              aspect={aspect}
            >
              <img ref={imgRef} src={imageSrc} alt="Crop" className="max-h-[50vh]" />
            </ReactCrop>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleDone}>Apply Crop</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
