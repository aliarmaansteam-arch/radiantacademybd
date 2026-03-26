import { useState, useRef, useCallback } from "react";
import { Upload, X, Loader2, Crop } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { ImageCropper } from "./image-cropper";

type Props = {
  bucket: string;
  value?: string;
  onChange: (url: string) => void;
  className?: string;
  folder?: string;
  enableCrop?: boolean;
};

export function ImageUpload({ bucket, value, onChange, className, folder = "", enableCrop = true }: Props) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadBlob = useCallback(async (blob: Blob, ext = "jpg") => {
    setUploading(true);
    const path = `${folder ? folder + "/" : ""}${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, blob, { upsert: true, contentType: blob.type });
    if (error) {
      setUploading(false);
      throw error;
    }
    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(path);
    onChange(publicUrl);
    setUploading(false);
  }, [bucket, folder, onChange]);

  const handleFileSelected = useCallback((file: File) => {
    if (enableCrop) {
      const reader = new FileReader();
      reader.onload = () => setCropSrc(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      uploadBlob(file, file.name.split(".").pop() || "jpg");
    }
  }, [enableCrop, uploadBlob]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) handleFileSelected(file);
  }, [handleFileSelected]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileSelected(file);
    e.target.value = "";
  };

  const handleCropComplete = useCallback((blob: Blob) => {
    setCropSrc(null);
    uploadBlob(blob);
  }, [uploadBlob]);

  const handleRecrop = useCallback(() => {
    if (value) setCropSrc(value);
  }, [value]);

  const remove = () => onChange("");

  return (
    <div className={cn("space-y-2", className)}>
      {value ? (
        <div className="relative inline-block group">
          <img src={value} alt="Uploaded" className="h-24 w-24 rounded-lg object-cover border border-border" />
          <div className="absolute -top-2 -right-2 flex gap-1">
            {enableCrop && (
              <button
                type="button"
                onClick={handleRecrop}
                className="bg-primary text-primary-foreground rounded-full p-1 hover:opacity-80 opacity-0 group-hover:opacity-100 transition-opacity"
                title="Re-crop"
              >
                <Crop className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={remove}
              className="bg-destructive text-destructive-foreground rounded-full p-1 hover:opacity-80"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors",
            dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50"
          )}
        >
          {uploading ? (
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
          ) : (
            <>
              <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Drag & drop an image or click to browse</p>
              {enableCrop && <p className="text-xs text-muted-foreground mt-1">You can crop after selecting</p>}
            </>
          )}
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      {cropSrc && (
        <ImageCropper
          open={!!cropSrc}
          onOpenChange={(v) => { if (!v) setCropSrc(null); }}
          imageSrc={cropSrc}
          onCropComplete={handleCropComplete}
        />
      )}
    </div>
  );
}
