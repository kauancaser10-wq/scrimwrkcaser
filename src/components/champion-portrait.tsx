import { useState } from "react";
import { findChampion } from "@/lib/wildrift-champions";
import { normalizeChampionName } from "@/lib/scrims";

export function ChampionPortrait({ name, size = 40 }: { name: string; size?: number }) {
  const champion = findChampion(name);
  const [failedImage, setFailedImage] = useState("");
  return champion && failedImage !== champion.image ? (
    <img src={champion.image} alt={champion.name} width={size} height={size} loading="lazy" onError={() => setFailedImage(champion.image)} className="shrink-0 rounded-lg border border-border object-cover object-top" style={{ width: size, height: size }} />
  ) : (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-lg border border-border bg-primary/10 text-xs font-bold text-primary" style={{ width: size, height: size }}>{name.trim().slice(0, 2).toUpperCase() || "—"}</span>
  );
}

export function ChampionLabel({ name }: { name: string }) {
  return <span className="inline-flex items-center gap-2"><ChampionPortrait name={name} size={32} /><span>{normalizeChampionName(name)}</span></span>;
}