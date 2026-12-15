const MAX_SIDE = 2000;

/** 휴대폰 사진을 글자가 읽히는 크기로 줄이고, 촬영 방향을 맞춰 JPEG로 바꿉니다. */
export async function toJpegBase64(file: File): Promise<string> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(
      "열 수 없는 사진 형식입니다. JPG나 PNG로 다시 시도해 주세요."
    );
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas
    .getContext("2d")!
    .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
}
