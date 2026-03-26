import { useState, useRef, useCallback } from "react";
import { Upload, X, Loader2, Crop } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { ImageCropper } from "./image-cropper";

type Props = {
  bucket: string;
  value: string[];
  onChange: (urls: string[]) => void;
  className?: string;
  folder?: string;
  max?: number;
  enableCrop?: boolean;
};

export function MultiImageUpload({ bucket, value = [], onChange, className, folder = "", max = 10, enableCrop = true }: Props) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropIndex, setCropIndex] = useState<number | null>(null);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadBlob = useCallback(async (blob: Blob, ext = "jpg") => {
    const path = `${folder ? folder + "/" : ""}${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from(bucket).upload(path, blob, { upsert: true, contentType: blob.type });
    if (error) throw error;
    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(path);
    return publicUrl;
  }, [bucket, folder]);

  const uploadWithoutCrop = useCallback(async (files: FileList | File[]) => {
    setUploading(true);
    const newUrls: string[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      if (value.length + newUrls.length >= max) break;
      try {
        const url = await uploadBlob(file, file.name.split(".").pop() || "jpg");
        newUrls.push(url);
      } catch {}
    }
    onChange([...value, ...newUrls]);
    setUploading(false);
  }, [uploadBlob, onChange, value, max]);

  const handleFilesSelected = useCallback((files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith("image/"));
    if (!enableCrop || arr.length === 0) {
      uploadWithoutCrop(arr);
      return;
    }
    // Crop first file, queue rest
    setPendingFiles(arr.slice(1));
    const reader = new FileReader();
    reader.onload = () => {
      setCropIndex(null); // new upload, not re-crop
      setCropSrc(reader.result as string);
    };
    reader.readAsDataURL(arr[0]);
  }, [enableCrop, uploadWithoutCrop]);

  const handleCropComplete = useCallback(async (blob: Blob) => {
    setCropSrc(null);
    setUploading(true);
    try {
      const url = await uploadBlob(blob);
      if (cropIndex !== null) {
        // Re-crop existing image
        const updated = [...value];
        updated[cropIndex] = url;
        onChange(updated);
      } else {
        onChange([...value, url]);
      }
    } catch {}

    // Process next pending file
    if (pendingFiles.length > 0) {
      const next = pendingFiles[0];
      setPendingFiles(prev => prev.slice(1));
      const reader = new FileReader();
      reader.onload = () => {
        setCropIndex(null);
        setCropSrc(reader.result as string);
      };
      reader.readAsDataURL(next);
    }
    setUploading(false);
  }, [uploadBlob, onChange, value, cropIndex, pendingFiles]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files?.length) handleFilesSelected(e.dataTransfer.files);
  }, [handleFilesSelected]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) handleFilesSelected(e.target.files);
    e.target.value = "";
  };

  const remove = (index: number) => onChange(value.filter((_, i) => i !== index));

  const recrop = (index: number) => {
    setCropIndex(index);
    setCropSrc(value[index]);
  };

  return (
    <div className={cn("space-y-3", className)}>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {value.map((url, i) => (
            <div key={i} className="relative group">
              <img src={url} alt={`Image ${i + 1}`} className="h-20 w-20 rounded-lg object-cover border border-border" />
              <div className="absolute -top-2 -right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {enableCrop && (
                  <button type="button" onClick={() => recrop(i)} className="bg-primary text-primary-foreground rounded-full p-1 hover:opacity-80" title="Re-crop">
                    <Crop className="h-3 w-3" />
                  </button>
                )}
                <button type="button" onClick={() => remove(i)} className="bg-destructive text-destructive-foreground rounded-full p-1 hover:opacity-80">
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {value.length < max && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors",
            dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50"
          )}
        >
          {uploading ? (
            <Loader2 className="h-6 w-6 animate-spin text-primary mx-auto" />
          ) : (
            <>
              <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-1" />
              <p className="text-xs text-muted-foreground">Drag & drop images or click ({value.length}/{max})</p>
              {enableCrop && <p className="text-xs text-muted-foreground">Crop each image before upload</p>}
            </>
          )}
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleFile} className="hidden" />
      {cropSrc && (
        <ImageCropper
          open={!!cropSrc}
          onOpenChange={(v) => { if (!v) { setCropSrc(null); setPendingFiles([]); } }}
          imageSrc={cropSrc}
          onCropComplete={handleCropComplete}
        />
      )}
    </div>
  );
}
