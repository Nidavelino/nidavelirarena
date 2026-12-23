import { ChevronsRight, CloudFog, Droplets, Orbit, PawPrint, Pin, RotateCw, Sparkles, Sword, Syringe, Zap, type LucideIcon } from "lucide-react";

/** Icon keys used by abilities in sim/characters. */
export const ABILITY_ICONS: Record<string, LucideIcon> = {
  syringe: Syringe,
  droplets: Droplets,
  needles: Pin,
  mist: CloudFog,
  wolf: PawPrint,
  sword: Sword,
  spin: RotateCw,
  dash: ChevronsRight,
  bolt: Zap,
  orb: Orbit,
};

export function abilityIcon(key: string): LucideIcon {
  return ABILITY_ICONS[key] ?? Sparkles;
}
