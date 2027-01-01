import { useState } from "react";
import { Camera, X } from "lucide-react";
import { compressImageFile, formatCopMiles } from "@/lib/finca";

interface FieldBoxProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FieldBox({ label, required, children, className = "" }: FieldBoxProps) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <label className="block text-xs font-semibold tracking-wide text-foreground/90">
        {label}
        {required && <span className="ml-1 text-destructive">*</span>}
      </label>
      {children}
    </div>
  );
}

interface CopPriceFieldProps {
  label: string;
  value: string;
  onChangeValue: (formatted: string) => void;
  required?: boolean;
  className?: string;
}

export function CopPriceField({
  label,
  value,
  onChangeValue,
  required,
  className = "",
}: CopPriceFieldProps) {
  return (
    <FieldBox label={label} required={required} className={className}>
      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-3 text-sm font-semibold text-muted-foreground">
          $
        </span>
        <input
          type="text"
          inputMode="numeric"
          required={required}
          value={value}
          onChange={(e) => onChangeValue(formatCopMiles(e.target.value))}
          placeholder="0"
          className="w-full rounded-lg border border-input bg-background py-2.5 pr-12 pl-7 text-sm font-medium tabular-nums"
        />
        <span className="pointer-events-none absolute right-3 text-xs font-medium text-muted-foreground">
          COP
        </span>
      </div>
    </FieldBox>
  );
}

interface PhotoCaptureFieldProps {
  label?: string;
  value: string | null;
  onChangePhoto: (dataUrl: string | null) => void;
  className?: string;
}

export function PhotoCaptureField({
  label = "Foto (cámara o archivo)",
  value,
  onChangePhoto,
  className = "",
}: PhotoCaptureFieldProps) {
  const [loadingPhoto, setLoadingPhoto] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoadingPhoto(true);
    try {
      const compressed = await compressImageFile(file);
      onChangePhoto(compressed);
    } finally {
      setLoadingPhoto(false);
      e.target.value = "";
    }
  }

  return (
    <FieldBox label={label} className={className}>
      <div className="flex flex-wrap items-center gap-2">
        <label className="finca-surface inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-muted/60 px-3 py-2 text-xs font-medium hover:bg-muted">
          <Camera className="h-4 w-4 text-primary" />
          <span>{loadingPhoto ? "Procesando foto..." : "Tomar / subir foto"}</span>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFile}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChangePhoto(null)}
            className="inline-flex items-center gap-1 rounded-lg border border-destructive/30 bg-destructive/10 px-2.5 py-2 text-xs font-medium text-destructive"
          >
            <X className="h-3.5 w-3.5" /> Quitar foto
          </button>
        )}
      </div>
      {value && (
        <div className="mt-2 overflow-hidden rounded-lg border border-border bg-muted/30 p-1.5">
          <img src={value} alt="Vista previa" className="h-28 w-full rounded object-cover" />
        </div>
      )}
    </FieldBox>
  );
}