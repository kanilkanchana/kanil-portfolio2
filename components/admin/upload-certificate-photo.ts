import { uploadPortfolioAsset } from "@/app/admin/content/actions";

const MAX_SOURCE = 30 * 1024 * 1024;
const MAX_REQUEST_IMAGE = 3_500_000;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function imageMime(file: File): string {
  if (IMAGE_TYPES.includes(file.type)) return file.type;
  if (file.type && file.type !== "application/octet-stream") return "";
  const ext = file.name.split(".").pop()?.toLowerCase();
  return ext === "jpg" || ext === "jpeg" ? "image/jpeg" : ext === "png" ? "image/png" : ext === "webp" ? "image/webp" : "";
}

async function decodePhoto(file: File): Promise<{source: CanvasImageSource; width:number; height:number; dispose:()=>void}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {source:bitmap,width:bitmap.width,height:bitmap.height,dispose:()=>bitmap.close()};
    } catch { /* Some browsers require the HTML image decoder. */ }
  }
  const local = URL.createObjectURL(file);
  const image = new Image();
  try {
    image.src = local;
    await image.decode();
    return {source:image,width:image.naturalWidth,height:image.naturalHeight,dispose:()=>URL.revokeObjectURL(local)};
  } catch {
    URL.revokeObjectURL(local);
    throw new Error("This photo could not be read. Try exporting it as JPG or PNG.");
  }
}

export async function prepareCertificatePhoto(file: File): Promise<File> {
  const mime = imageMime(file);
  if (!mime || !file.size) throw new Error("Choose a JPG, PNG or WebP certificate photo.");
  if (file.size > MAX_SOURCE) throw new Error("Choose a photo smaller than 30 MB.");
  // Validate the image before upload, including images with missing MIME metadata.
  const input = file.type === mime ? file : new File([file], file.name, {type:mime});
  const photo = await decodePhoto(input);
  try {
    if (!photo.width || !photo.height) throw new Error("The photo has no readable image content.");
    if (input.size <= MAX_REQUEST_IMAGE) return input;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Image compression is unavailable in this browser.");
    // Start at high resolution and quality for small printed certificate text.
    const attempts = [[3200,.94],[3000,.90],[2600,.87],[2200,.85],[1800,.83],[1400,.80]];
    for (const [limit,quality] of attempts) {
      const scale = Math.min(1, limit / Math.max(photo.width,photo.height));
      canvas.width = Math.max(1,Math.round(photo.width*scale));
      canvas.height = Math.max(1,Math.round(photo.height*scale));
      ctx.fillStyle="#fff";
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(photo.source,0,0,canvas.width,canvas.height);
      const blob = await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/jpeg",quality));
      if (blob && blob.size > 0 && blob.size <= MAX_REQUEST_IMAGE && blob.type === "image/jpeg") {
        const name = file.name.replace(/\.[^.]+$/,"") || "certificate";
        return new File([blob],name+".jpg",{type:"image/jpeg"});
      }
    }
    throw new Error("This photo is still too large after compression. Try a smaller image.");
  } finally {
    photo.dispose();
  }
}

export async function uploadCertificatePhoto(file: File, report: (message:string)=>void): Promise<string> {
  report("Preparing certificate photo…");
  const image = await prepareCertificatePhoto(file);
  report("Uploading "+(image.size / 1024 / 1024).toFixed(2)+" MB…");
  const form = new FormData();
  form.set("file",image);
  let result: Awaited<ReturnType<typeof uploadPortfolioAsset>>;
  try {
    result = await uploadPortfolioAsset(form);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown network error";
    throw new Error("Upload request failed. Check your connection and try again. "+message);
  }
  if (!result.ok || !result.url) throw new Error(result.error || "Storage did not return an image URL.");
  report("Checking the uploaded photo…");
  const preview = new Image();
  preview.src = result.url;
  try { await preview.decode(); }
  catch { throw new Error("The file was uploaded, but its public image URL could not load. Check portfolio-media public access or retry."); }
  return result.url;
}
