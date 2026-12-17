"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import type { Area, CropperProps } from "react-easy-crop";
import * as Dialog from "@radix-ui/react-dialog";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/ui";

// The cropper only loads when someone picks a photo.
const Cropper = dynamic(() => import("react-easy-crop").then((m) => m.default as React.ComponentType<Partial<CropperProps> & Pick<CropperProps, "image" | "crop" | "zoom" | "onCropChange">>), { ssr: false });

const OUTPUT = 320; // px, square. Plenty for the largest place a photo is shown.
const MAX_FILE = 10 * 1024 * 1024;
const MAX_CHARS = 120_000; // what the server accepts is a little more

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("That file is not an image the browser can open."));
    img.src = src;
  });
}

/** Cuts the chosen square out of the picture and shrinks it to a small data URL. */
async function cropToDataUrl(src: string, area: Area): Promise<string> {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT;
  canvas.height = OUTPUT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser cannot edit images.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, OUTPUT, OUTPUT);
  for (const quality of [0.9, 0.8, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL("image/webp", quality);
    // Browsers without WebP encoding hand back PNG, which is too big, so use JPEG there.
    const out = url.startsWith("data:image/webp") ? url : canvas.toDataURL("image/jpeg", quality);
    if (out.length <= MAX_CHARS) return out;
  }
  throw new Error("That photo is too detailed to store. Pick a simpler one.");
}

export function AvatarPicker({ name, value, onChange }: { name: string; value: string; onChange: (url: string) => void }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [source, setSource] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [working, setWorking] = useState(false);

  const close = () => {
    if (source) URL.revokeObjectURL(source);
    setSource(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setArea(null);
  };

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so choosing the same file again still opens the cropper
    if (!file) return;
    if (!file.type.startsWith("image/")) return void toast.error("Choose an image file.");
    if (file.size > MAX_FILE) return void toast.error("Choose an image under 10 MB.");
    setSource(URL.createObjectURL(file));
  };

  const confirm = async () => {
    if (!source || !area) return;
    setWorking(true);
    try {
      onChange(await cropToDataUrl(source, area));
      close();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not use that photo.");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className="flex items-center gap-5">
      <UserAvatar name={name || "You"} src={value} className="w-24 h-24 text-3xl" />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="pb-btn pb-btn-line" onClick={() => fileInput.current?.click()}>
          {value ? "Change photo" : "Add photo"}
        </button>
        {value && (
          <button type="button" className="pb-btn pb-btn-line" onClick={() => onChange("")}>
            Remove
          </button>
        )}
        <input ref={fileInput} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-label="Choose a photo" onChange={pick} />
      </div>

      <Dialog.Root open={!!source} onOpenChange={(open) => !open && !working && close()}>
        <Dialog.Portal>
          <Dialog.Overlay className="pb-fade fixed inset-0 z-[70] bg-[rgba(3,10,22,0.7)]" />
          <Dialog.Content className="pb-dialog fixed left-1/2 top-1/2 z-[70] w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 border bg-surface text-ink p-5 shadow-2xl">
            <Dialog.Title className="text-lg font-bold mb-1">Crop your photo</Dialog.Title>
            <Dialog.Description className="text-sm text-muted-text mb-4">Drag to move it. Zoom to fit your face in the square.</Dialog.Description>
            <div className="relative w-full aspect-square bg-black">
              {source && (
                <Cropper
                  image={source}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  minZoom={1}
                  maxZoom={4}
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={(_, pixels) => setArea(pixels)}
                />
              )}
            </div>
            <label className="flex items-center gap-3 mt-4 text-sm font-bold">
              Zoom
              <input
                type="range"
                min={1}
                max={4}
                step={0.01}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                aria-label="Zoom"
                className="flex-1 accent-[var(--signal)]"
              />
            </label>
            <div className="flex justify-end gap-3 mt-5">
              <button type="button" className="pb-btn pb-btn-line" onClick={close} disabled={working}>
                Cancel
              </button>
              <button type="button" className="pb-btn pb-btn-signal" onClick={confirm} disabled={working || !area}>
                {working ? "Saving…" : "Use photo"}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
