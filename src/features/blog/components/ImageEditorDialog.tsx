import { useCallback, useRef, useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/forms/label';

interface Props {
  file: File;
  open: boolean;
  aspect?: number;         // e.g. 16/9, 4/3, 1
  presetAspects?: number[];
  onCancel: () => void;
  onApply: (blob: Blob) => void;
}

const ASPECT_PRESETS: { label: string; value?: number }[] = [
  { label: 'Free' },
  { label: '16:9', value: 16 / 9 },
  { label: '4:3', value: 4 / 3 },
  { label: '1:1', value: 1 },
];

const DEFAULT_BRIGHTNESS = 100;
const DEFAULT_CONTRAST = 100;
const DEFAULT_SATURATION = 100;

export function ImageEditorDialog({
  file,
  open,
  aspect,
  presetAspects,
  onCancel,
  onApply,
}: Props) {
  const url = useRef(URL.createObjectURL(file));
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);
  const [aspectState, setAspectState] = useState<number | undefined>(aspect);
  const [brightness, setBrightness] = useState(DEFAULT_BRIGHTNESS);
  const [contrast, setContrast] = useState(DEFAULT_CONTRAST);
  const [saturation, setSaturation] = useState(DEFAULT_SATURATION);
  const [busy, setBusy] = useState(false);

  const onCropComplete = useCallback((_: Area, areaPixels: Area) => setCroppedArea(areaPixels), []);

  const presets = presetAspects
    ? ASPECT_PRESETS.filter((p) => !p.value || presetAspects.includes(p.value))
    : ASPECT_PRESETS;

  const apply = async () => {
    if (!croppedArea) return;
    setBusy(true);
    try {
      const img = await loadImage(url.current);
      const canvas = document.createElement('canvas');
      canvas.width = croppedArea.width;
      canvas.height = croppedArea.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');

      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

      // Source offset calculations for rotation-aware drawing
      ctx.drawImage(
        img,
        croppedArea.x, croppedArea.y, croppedArea.width, croppedArea.height,
        -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height,
      );

      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas export failed'))), 'image/png'),
      );
      onApply(blob);
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-3xl rounded-lg border bg-background shadow-xl">
        <div className="border-b px-4 py-2 text-sm font-semibold">Edit image</div>

        <div className="relative h-72 w-full bg-black/10">
          <Cropper
            image={url.current}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspectState}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={onCropComplete}
            restrictPosition
          />
        </div>

        <div className="grid grid-cols-1 gap-3 px-4 py-3 sm:grid-cols-3">
          <div>
            <Label className="text-xs">Aspect</Label>
            <div className="mt-1 flex gap-1">
              {presets.map((p) => (
                <Button
                  key={p.label}
                  size="sm"
                  type="button"
                  variant={aspectState === p.value ? 'secondary' : 'ghost'}
                  onClick={() => setAspectState(p.value)}
                >
                  {p.label}
                </Button>
              ))}
            </div>
          </div>

          <SliderRow label={`Zoom ${(zoom * 100).toFixed(0)}%`} min={1} max={3} step={0.01} value={zoom} onChange={setZoom} />
          <SliderRow label={`Rotation ${rotation}°`} min={-180} max={180} step={1} value={rotation} onChange={setRotation} />

          <SliderRow label={`Brightness ${brightness}%`} min={50} max={150} step={1} value={brightness} onChange={setBrightness} />
          <SliderRow label={`Contrast ${contrast}%`} min={50} max={150} step={1} value={contrast} onChange={setContrast} />
          <SliderRow label={`Saturation ${saturation}%`} min={0} max={200} step={1} value={saturation} onChange={setSaturation} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2">
          <div className="flex gap-1">
            <Button size="sm" type="button" variant="outline" onClick={() => setFlipH((v) => !v)}>
              Flip H
            </Button>
            <Button size="sm" type="button" variant="outline" onClick={() => setFlipV((v) => !v)}>
              Flip V
            </Button>
            <Button
              size="sm"
              type="button"
              variant="ghost"
              onClick={() => {
                setBrightness(DEFAULT_BRIGHTNESS);
                setContrast(DEFAULT_CONTRAST);
                setSaturation(DEFAULT_SATURATION);
                setRotation(0);
                setZoom(1);
                setFlipH(false);
                setFlipV(false);
                setAspectState(aspect);
              }}
            >
              Reset
            </Button>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="button" onClick={apply} disabled={busy}>
              {busy ? 'Processing…' : 'Apply changes'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SliderRow({
  label, min, max, step, value, onChange,
}: { label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <Label className="text-xs">{label}</Label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        className="mt-1 w-full accent-primary"
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = src;
  });
}
