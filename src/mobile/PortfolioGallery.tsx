import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import PortfolioDialog from "./PortfolioDialog";
import cartoon from "@/assets/portfolio/shashwat-portrait-glasses.webp";

const media = import.meta.glob<string>(
  [
    "/src/assets/bento-*.jpeg",
    "!/src/assets/bento-face.jpeg",
    "/src/assets/videos/highlight-*.mp4",
  ],
  { eager: true, query: "?url", import: "default" },
);
const captions: Record<string, string> = {
  architecture: "City architecture",
  bike: "Out for a ride",
  bus: "On the road",
  cat: "A quiet afternoon",
  dog: "Making a friend",
  flower: "Bougainvillea",
  guitar: "After hours",
  iitm: "On campus",
  temple: "Temple visit",
};
const slides = [
  { url: cartoon, video: false, caption: "Shashwat Upadhyay" },
  ...Object.entries(media).map(([file, url]) => {
    const video = file.endsWith(".mp4");
    const key = file.split("/").pop()!.split(".")[0];
    return {
      url,
      video,
      caption: video
        ? "Video highlight " + key.split("-")[1]
        : captions[key.replace("bento-", "")],
    };
  }),
];
export default function PortfolioGallery({ onClose }: { onClose: () => void }) {
  const [position, setPosition] = useState(0);
  const slide = slides[position];
  return (
    <PortfolioDialog titleId="gallery-heading" onClose={onClose}>
      <div className="dialog-top">
        <h2 id="gallery-heading">{slide.url === cartoon ? "Illustrated portrait" : "Field photographs & film"}</h2>
        <button
          className="icon-btn push"
          onClick={onClose}
          aria-label="Close gallery"
        >
          <X />
        </button>
      </div>
      <figure className="gallery-view" data-portrait={slide.url === cartoon || undefined}>
        {slide.video ? (
          <video
            key={slide.url}
            controls
            playsInline
            preload="metadata"
            src={slide.url}
            aria-label={slide.caption}
          />
        ) : (
          <img src={slide.url} alt={slide.caption} />
        )}
        <figcaption>
          <button
            className="icon-btn"
            onClick={() =>
              setPosition((position - 1 + slides.length) % slides.length)
            }
            aria-label="Previous item"
          >
            <ChevronLeft />
          </button>
          <span>
            {slide.caption} · {position + 1}/{slides.length}
          </span>
          <button
            className="icon-btn"
            onClick={() => setPosition((position + 1) % slides.length)}
            aria-label="Next item"
          >
            <ChevronRight />
          </button>
        </figcaption>
      </figure>
    </PortfolioDialog>
  );
}
