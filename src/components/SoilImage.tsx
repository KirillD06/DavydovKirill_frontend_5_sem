import { useState } from "react";

import { publicAsset } from "../runtime";

export const DEFAULT_IMAGE = publicAsset("default.svg");
export const DEFAULT_VIDEO = publicAsset("default.mp4");

export function SoilImage({
  src,
  name,
  className,
}: {
  src: string;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <img
      className={className}
      src={failed || !src ? DEFAULT_IMAGE : src}
      alt={name}
      onError={() => setFailed(true)}
    />
  );
}
