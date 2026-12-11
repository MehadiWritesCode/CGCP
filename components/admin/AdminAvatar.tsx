"use client";

import { useState } from "react";
import Image from "next/image";

export default function AdminAvatar({
  src,
  name,
}: {
  src: string | null;
  name: string;
}) {
  const [error, setError] = useState(false);
  const showImage = Boolean(src) && !error;

  return (
    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center overflow-hidden">
      {showImage ? (
        <Image
          src={src as string}
          alt={name}
          width={40}
          height={40}
          className="w-full h-full object-cover"
          onError={() => setError(true)}
        />
      ) : (
        <span className="text-green-700 font-bold">
          {name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}
