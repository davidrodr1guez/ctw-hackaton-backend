import React from "react";

export interface TabBarItem {
  /** Stable key, also used as the value passed to `onSelect`. */
  id: string;
  /** Label printed under the glyph. */
  label: string;
  /** Glyph — an outlined mark reads best at this size. */
  icon: React.ReactNode;
}

export interface TabBarProps {
  /** The four (or fewer) destinations. */
  items: TabBarItem[];
  /** `id` of the active destination. */
  activeId: string;
  /** Fired with the pressed item's `id`. */
  onSelect?: (id: string) => void;
}

/**
 * The bottom navigation: a white bar of outlined glyphs with labels, the active
 * one carried in full ink and the rest muted.
 */
export function TabBar({ items, activeId, onSelect }: TabBarProps) {
  return (
    <nav className="k-tabbar">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            className={`k-tabbar__item${active ? " k-tabbar__item--active" : ""}`}
            aria-current={active ? "page" : undefined}
            onClick={() => onSelect?.(item.id)}
          >
            <span className="k-tabbar__icon">{item.icon}</span>
            <span className="k-tabbar__label">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
