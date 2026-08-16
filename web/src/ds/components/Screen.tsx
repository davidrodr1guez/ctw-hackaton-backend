import React from "react";

export interface ScreenProps {
  /** Screen body — stack of cards, lockups and strips. */
  children: React.ReactNode;
  /** Sticky footer slot, normally a `TabBar`. */
  tabBar?: React.ReactNode;
  /** Draw the four registration crosses in the gutters. On by default. */
  marks?: boolean;
}

/**
 * The paper substrate every kiosk screen sits on: grey ground, generous gutters,
 * and registration crosses at the corners of the content column. Wrap every
 * composition in this — components are drawn for this background, not for white.
 */
export function Screen({ children, tabBar, marks = true }: ScreenProps) {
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
