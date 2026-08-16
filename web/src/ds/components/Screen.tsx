import React from "react";

export interface ScreenProps {
  /** Screen body — stack of cards, lockups and strips. */
  children: React.ReactNode;
  /** Sticky footer slot, normally a `TabBar`. */
  tabBar?: React.ReactNode;
  /** Draw the four registration crosses. Off by default — the cards carry the page. */
  marks?: boolean;
}

/**
 * Dark substrate every Trazo screen sits on. Components are drawn for this
 * black ground, not for white.
 */
export function Screen({ children, tabBar, marks = false }: ScreenProps) {
  return (
    <div className="k-screen">
      <div className="k-screen__body">
        {marks && (
          <>
            <span className="k-screen__mark k-screen__mark--tl" aria-hidden="true">
              +
            </span>
            <span className="k-screen__mark k-screen__mark--tr" aria-hidden="true">
              +
            </span>
            <span className="k-screen__mark k-screen__mark--bl" aria-hidden="true">
              +
            </span>
            <span className="k-screen__mark k-screen__mark--br" aria-hidden="true">
              +
            </span>
          </>
        )}
        <div className="k-screen__stack">{children}</div>
      </div>
      {tabBar && <div className="k-screen__footer">{tabBar}</div>}
    </div>
  );
}
