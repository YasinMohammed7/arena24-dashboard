import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";
import {
  useLocationById,
  useUploadLocationGallery,
} from "@/api/queries/locations";
import { useDeleteMedia } from "@/api/queries/media";

const toImageUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  const base = import.meta.env.VITE_API_BASE_URL || "";
  return `${base}${path}`;
};

interface LocationGalleryProps {
  locationId: number;
}

export default function LocationGallery({ locationId }: LocationGalleryProps) {
  const { data: location, isLoading } = useLocationById(locationId);
  const uploadMutation = useUploadLocationGallery();
  const deleteMutation = useDeleteMedia();
  const fileRef = useRef<HTMLInputElement>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [inputKey, setInputKey] = useState(0);

  const media = (location as Record<string, unknown>)?.media as
    | Array<{
        id: string;
        url: string;
        altText?: string;
        fileName?: string;
      }>
    | undefined;

  const handleUpload = async () => {
    if (selectedFiles.length === 0) return;
    await uploadMutation.mutateAsync({
      id: locationId,
      images: selectedFiles,
    });
    setSelectedFiles([]);
    if (fileRef.current) fileRef.current.value = "";
    setInputKey((k) => k + 1);
  };

  if (isLoading) {
    return (
      <p className="text-xs text-muted-foreground">Se încarcă galeria...</p>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-muted-foreground">Galerie</p>

      {(media ?? []).length === 0 ? (
        <p className="text-xs text-muted-foreground">Nicio imagine încă</p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
          {media?.map((m) => {
            const src = toImageUrl(m.url);
            if (!src) return null;
            return (
              <div
                key={m.id}
                className="relative group aspect-square rounded border border-border overflow-hidden"
              >
                <a
                  href={src}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full h-full hover:opacity-80 transition-opacity"
                >
                  <img
                    src={src}
                    alt={m.altText || m.fileName || "media"}
                    className="w-full h-full object-cover"
                  />
                </a>
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(m.id)}
                  className="absolute top-1 right-1 p-1 rounded bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2">
        <input
          key={inputKey}
          type="file"
          multiple
          accept="image/*"
          className="text-sm flex-1"
          ref={fileRef}
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            setSelectedFiles(files);
          }}
        />
        <Button
          size="sm"
          disabled={uploadMutation.isPending || selectedFiles.length === 0}
          onClick={handleUpload}
        >
          {uploadMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            "Încarcă"
          )}
        </Button>
      </div>
    </div>
  );
}
