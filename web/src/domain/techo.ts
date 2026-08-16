import type { RequestItem } from "@/domain/types";

export function ceiling(kitCount: number, maxPerKit: number): number {
  return kitCount * maxPerKit;
}

export function remaining(kitCount: number, item: RequestItem): number {
  return ceiling(kitCount, item.maxPerKit) - item.registeredUnits;
}
