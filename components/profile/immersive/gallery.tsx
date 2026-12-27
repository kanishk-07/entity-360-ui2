import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, Minus, Plus, X } from "lucide-react";
import type { Profile } from "@/lib/profile";

const photos: Record<string, [string, string]> = {
  Mumbai: ["Mumbai Bandra-Worli Sea Link.jpg", "Rutiknatekar"],
  "New Delhi": ["Kartavya Path in the evening in New Delhi 01.jpg", "Pinakpani"],
  Bengaluru: ["UB City towers, Bangalore (2025).jpg", "Gpkp"],
  Chennai: ["Chennai - bird's-eye view.jpg", "SlowPhoton"],
  Pune: ["Pune West skyline - March 2017.jpg", "Ujjawal.Gayakwad"],
  Ahmedabad: ["Atal Pedestrian Bridge at Night.jpg", "KartikMistry"],
  Hyderabad: ["Aerial view of Durgam cheruvu and Hitech CIty.jpg", "iMahesh"],
  Jaipur: ["Jaipur 03-2016 39 Jal Mahal - Water Palace.jpg", "A.Savin"],
};

type Place = { city: string; name: string };
function path(city: string) {
  return "/profile/cities/" + city.toLowerCase().replaceAll(" ", "-") + ".webp";
}

function Viewer({ places, initial, close }: { places: Place[]; initial: number; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(initial);
  const [zoom, setZoom] = useState(false);
  const { city, name } = places[index];
  const [title, credit] = photos[city];
  const frame = useRef<HTMLDivElement>(null);
  function move(step: number) {
    setZoom(false);
    setIndex((prev) => (prev + step + places.length) % places.length);
  }
  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="city-viewer"
      aria-label="Cities in this network"
      onClose={(e) => {
        if (!e.currentTarget.open) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") move(-1);
        if (e.key === "ArrowRight") move(1);
      }}
    >
      <div className="section-heading">
        <h2 aria-live="polite">
          {city} <small>{name}</small>
        </h2>
        <div className="button-group">
          <button
            className="icon-button"
            onClick={() => setZoom(!zoom)}
            aria-label={zoom ? "Zoom out" : "Zoom in"}
          >
            {zoom ? <Minus /> : <Plus />}
          </button>
          <button className="icon-button" onClick={close} aria-label="Close gallery">
            <X />
          </button>
        </div>
      </div>
      <div className="city-enlargement" ref={frame}>
        <motion.div
          key={index + String(zoom)}
          drag={zoom ? true : "x"}
          dragConstraints={zoom ? frame : { left: 0, right: 0 }}
          dragElastic={zoom ? 0.05 : 0.55}
          onDragEnd={(_, { offset }) => {
            if (!zoom && Math.abs(offset.x) > 42) move(offset.x < 0 ? 1 : -1);
          }}
          className={zoom ? "magnified" : undefined}
          initial={{ opacity: 0.5, scale: zoom ? 0.8 : 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Image fill unoptimized src={path(city)} draggable={false} alt={title.replace(".jpg", "")} />
        </motion.div>
      </div>
      <div className="city-caption">
        <a
          href={
            "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(title.replaceAll(" ", "_"))
          }
          target="_blank"
          rel="noreferrer"
        >
          {credit}
        </a>
        {" · "}
        {city === "Jaipur" ? (
          <a href="https://artlibre.org/licence/lal/en/">Free Art License</a>
        ) : (
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
        )}
        {" · Resized for display"}
      </div>
      <div className="pager">
        <button className="icon-button" aria-label="Previous image" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        {index + 1} / {places.length}
        <button className="icon-button" aria-label="Next image" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
    </dialog>
  );
}

export function CityGallery({ profile }: { profile: Profile }) {
  const [open, setOpen] = useState<number>();
  const places = [
    { city: profile.person.city, name: profile.person.name },
    ...profile.sections.Relationships.filter((edge) => edge.kind === "person").map((edge) => ({
      city: edge.fields.Location?.split(",")[0],
      name: edge.title,
    })),
  ].filter(({ city }) => Object.hasOwn(photos, city));
  if (!places.length) return null;
  return (
    <section className="city-section">
      <h2>Cities in this network</h2>
      <div className="city-strip">
        {places.map(({ city, name }, i) => (
          <motion.button key={name} onClick={() => setOpen(i)} whileTap={{ scale: 0.98 }}>
            <span>
              <Image fill src={path(city)} alt="" sizes="(max-width: 720px) 58vw, 240px" />
              <Expand size={18} />
            </span>
            <strong>{city}</strong>
            {name}
          </motion.button>
        ))}
      </div>
      {open !== undefined && <Viewer places={places} initial={open} close={() => setOpen(undefined)} />}
    </section>
  );
}
