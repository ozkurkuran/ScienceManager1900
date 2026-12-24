export type Shared = "shared" | "saved" | "cancelled" | "failed";

const FILE = "science-manager-1900.png";

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false; // no permission or no secure context: the text can be selected by hand
  }
}

export function saveImage(blob: Blob) {
  const link = document.createElement("a");
  link.download = FILE;
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

/** The device's own share sheet when it takes pictures, otherwise a download and the copied text. */
export async function shareCard(blob: Blob, text: string): Promise<{ how: Shared; copied: boolean }> {
  const files = [new File([blob], FILE, { type: "image/png" })];
  if (navigator.canShare?.({ files }))
    try {
      await navigator.share({ files, text });
      return { how: "shared", copied: false };
    } catch (e) {
      if ((e as Error).name === "AbortError") return { how: "cancelled", copied: false };
      /* refused by the device: fall through to the download */
    }
  const copied = await copyText(text);
  try {
    saveImage(blob);
    return { how: "saved", copied };
  } catch {
    return { how: "failed", copied };
  }
}
