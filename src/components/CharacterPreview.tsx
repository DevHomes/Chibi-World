import { useEffect, useRef, useState } from "react";
import { OperationStatus } from "./OperationStatus";

type PreviewProps = { src: string; width: number; height: number; alt: string };

export function CharacterPreview({ src, width, height, alt }: PreviewProps) {
  const [state, setState] = useState<"loading" | "success" | "error">("loading");
  const image = useRef<HTMLImageElement>(null);

  // A cached image can finish before React attaches the load handlers.
  useEffect(() => {
    if (image.current?.complete) setState(image.current.naturalWidth ? "success" : "error");
  }, []);

  return (
    <div style={{ width, maxWidth: "100%" }}>
      {state !== "error" && (
        <img
          ref={image}
          src={src}
          width={width}
          height={height}
          alt={alt}
          className="block select-none"
          style={{ width, height }}
          aria-busy={state === "loading"}
          onLoad={() => setState("success")}
          onError={() => setState("error")}
        />
      )}
      <OperationStatus state={state} role="status">
        {state === "loading" && "Generating character…"}
        {state === "success" && "Character ready."}
        {state === "error" && <>Could not load the character. <button type="button" onClick={() => setState("loading")}>Try again</button></>}
      </OperationStatus>
    </div>
  );
}
