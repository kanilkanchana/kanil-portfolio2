import { uploadPortfolioAsset } from "@/app/admin/content/actions";

export async function uploadImage(file: File) {
  if (!["image/jpeg","image/png","image/webp"].includes(file.type) || !file.size || file.size > 5*1024*1024)
    throw new Error("Choose a JPG, PNG or WebP up to 5 MB.");
  const form = new FormData();
  if (file.size > 4000000) {
    // Keep multipart requests below the hosting provider's request size limit.
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2400/Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width*scale));
    canvas.height = Math.max(1, Math.round(bitmap.height*scale));
    canvas.getContext("2d")!.drawImage(bitmap,0,0,canvas.width,canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob|null>(resolve => canvas.toBlob(resolve,"image/webp",0.87));
    if (!blob || blob.size > 4000000) throw new Error("Please choose a smaller image.");
    form.set("file",blob,"project.webp");
  } else form.set("file",file);
  const {ok,url,error} = await uploadPortfolioAsset(form);
  if (!ok || !url) throw new Error(error || "Storage did not return an image URL.");
  const image = new Image();
  image.src = url;
  try { await image.decode(); }
  catch { throw new Error("Uploaded, but the preview cannot load. Check portfolio-media public access."); }
  return url;
}
