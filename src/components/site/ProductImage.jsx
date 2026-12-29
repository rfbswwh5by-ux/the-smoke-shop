import { useState } from "react";
import { categoryImage } from "@/lib/defaultMedia";

export default function ProductImage({ src, category, alt = "", className = "", ...props }) {
  const [failed, setFailed] = useState(null);
  const fallback = categoryImage(category);
  const current = !src || failed === src ? fallback : src;
  return (
    <img
      {...props}
      src={current}
      alt={alt}
      className={className}
      onError={() => {
        if (current !== fallback) setFailed(src);
      }}
    />
  );
}
