const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
      <rect width="400" height="400" fill="#f1f5f9"/>
      <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle" fill="#475569" font-family="sans-serif" font-size="22">
        ছবি নেই
      </text>
      <text x="50%" y="57%" dominant-baseline="middle" text-anchor="middle" fill="#64748b" font-family="sans-serif" font-size="16">
        No Image
      </text>
    </svg>
  `);

// অ্যাডমিনে ফাইল সিলেক্ট করলে Base64 বানিয়ে প্রিভিউ ও সেভ করার জন্য
function readProductImageFile(fileInput, urlInput, previewEl) {
  const file = fileInput?.files?.[0];
  if (!file) return Promise.resolve((urlInput?.value || "").trim());

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (urlInput) urlInput.value = reader.result;
      if (previewEl) {
        previewEl.src = reader.result;
        previewEl.style.display = "block";
      }
      resolve(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// স্টোরফ্রন্টে ছবি না থাকলে বা লিংক ভেঙে গেলে অটো ফলব্যাক
function getProductImageSrc(product) {
  const src = (product?.image || product?.imageUrl || "").trim();
  return src || FALLBACK_PRODUCT_IMAGE;
}

function attachImageFallback(imgEl) {
  imgEl.onerror = () => {
    imgEl.onerror = null;
    imgEl.src = FALLBACK_PRODUCT_IMAGE;
  };
}