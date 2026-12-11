import { useCallback, useEffect, useMemo, useState } from 'react';
import { RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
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
const DEFAULT_HUE = 0;

export function ImageEditorDialog({
  file,
  open,
  aspect,
  presetAspects,
  onCancel,
  onApply,
}: Props) {
  const imageUrl = useMemo(() => URL.createObjectURL(file), [file]);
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
  const [hue, setHue] = useState(DEFAULT_HUE);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => URL.revokeObjectURL(imageUrl), [imageUrl]);

  const onCropComplete = useCallback((_: Area, areaPixels: Area) => setCroppedArea(areaPixels), []);
  const rotateBy = (degrees: number) => {
    setRotation((value) => ((value + degrees + 180) % 360 + 360) % 360 - 180);
  };

  const presets = presetAspects
    ? ASPECT_PRESETS.filter((p) => !p.value || presetAspects.includes(p.value))
    : ASPECT_PRESETS;

  const apply = async () => {
    if (!croppedArea) return;
    setBusy(true);
    setError('');
    try {
      const img = await loadImage(imageUrl);
      const canvas = document.createElement('canvas');
      canvas.width = croppedArea.width;
      canvas.height = croppedArea.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas not supported');

      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) hue-rotate(${hue}deg)`;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);

      ctx.drawImage(
        img,
        croppedArea.x, croppedArea.y, croppedArea.width, croppedArea.height,
        -canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height,
      );

      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas export failed'))), 'image/png'),
      );
      onApply(blob);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to edit this image.');
    } finally {
      setBusy(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/70 p-3 sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="image-editor-title"
        className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl border bg-background shadow-2xl"
      >
        <div className="border-b px-5 py-4">
          <h2 id="image-editor-title" className="font-semibold">Edit image</h2>
          <p className="mt-1 text-sm text-muted-foreground">Crop and adjust the image before saving it to the gallery.</p>
        </div>

        <div className="relative h-[min(56vh,480px)] w-full bg-neutral-950">
          <Cropper
            image={imageUrl}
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

        <div className="grid grid-cols-1 gap-x-5 gap-y-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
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

          <div>
            <Label className="text-xs">Zoom {(zoom * 100).toFixed(0)}%</Label>
            <div className="mt-1 flex items-center gap-2">
              <Button size="icon" type="button" variant="outline" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom((value) => Math.max(1, value - 0.1))}>
                <ZoomOut />
              </Button>
              <input aria-label="Zoom" type="range" min={1} max={3} step={0.01} value={zoom} className="w-full accent-primary" onChange={(event) => setZoom(Number(event.target.value))} />
              <Button size="icon" type="button" variant="outline" aria-label="Zoom in" disabled={zoom >= 3} onClick={() => setZoom((value) => Math.min(3, value + 0.1))}>
                <ZoomIn />
              </Button>
            </div>
          </div>

          <div>
            <Label className="text-xs">Rotate {rotation}°</Label>
            <div className="mt-1 flex items-center gap-2">
              <Button size="icon" type="button" variant="outline" aria-label="Rotate left" onClick={() => rotateBy(-90)}>
                <RotateCcw />
              </Button>
              <input aria-label="Fine rotation" type="range" min={-180} max={180} step={1} value={rotation} className="w-full accent-primary" onChange={(event) => setRotation(Number(event.target.value))} />
              <Button size="icon" type="button" variant="outline" aria-label="Rotate right" onClick={() => rotateBy(90)}>
                <RotateCw />
              </Button>
            </div>
          </div>
          <SliderRow label={`Brightness ${brightness}%`} min={50} max={150} step={1} value={brightness} onChange={setBrightness} />
          <SliderRow label={`Contrast ${contrast}%`} min={50} max={150} step={1} value={contrast} onChange={setContrast} />
          <SliderRow label={`Saturation ${saturation}%`} min={0} max={200} step={1} value={saturation} onChange={setSaturation} />
          <SliderRow label={`Hue ${hue}°`} min={-180} max={180} step={1} value={hue} onChange={setHue} />
        </div>

        {error && <p role="alert" className="mx-5 mb-3 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">{error}</p>}

        <div className="flex flex-col-reverse gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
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
                setHue(DEFAULT_HUE);
                setRotation(0);
                setZoom(1);
                setFlipH(false);
                setFlipV(false);
                setCrop({ x: 0, y: 0 });
                setAspectState(aspect);
              }}
            >
              Reset
            </Button>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
            <Button type="button" onClick={() => void apply()} disabled={busy || !croppedArea}>
              {busy ? 'Processing…' : 'Apply changes'}
            </Button>
          </div>
        </div>
      </section>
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
