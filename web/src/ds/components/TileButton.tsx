import React from "react";

export type TileButtonTone = "paper" | "ink";

export interface TileButtonProps {
  /** Headline, set in the title face, e.g. "Take out". */
  title: string;
  /** Secondary line under the title — the localized or explanatory name. */
  subtitle?: string;
  /** Footnote pinned to the bottom edge, conventionally prefixed with "/". */
  footnote?: string;
  /** Illustration slot, centred in the tile's open middle. */
  art?: React.ReactNode;
  /** `paper` is white-on-white; `ink` inverts to the black tile. */
  tone?: TileButtonTone;
  /** Press handler — the tile is a button whenever this is set. */
  onClick?: () => void;
}

/**
 * The primary way into a flow: a tall square tile with the label stacked at the
 * top, an illustration in the middle, and a footnote on the bottom rule. Ship
 * these in pairs, one `paper` and one `ink`, to set up the page's contrast.
 */
export function TileButton({
  title,
  subtitle,
  footnote,
  art,
  tone = "paper",
  onClick,
}: TileButtonProps) {
  const cls = `k-tile k-tile--${tone}`;
  const body = (
    <>
      <div className="k-tile__head">
        <span className="k-tile__title">{title}</span>
        {subtitle && <span className="k-tile__subtitle">{subtitle}</span>}
      </div>
      <div className="k-tile__art">{art}</div>
      {footnote && <div className="k-tile__footnote">{footnote}</div>}
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={cls} onClick={onClick}>
        {body}
      </button>
    );
  }
  return <div className={cls}>{body}</div>;
}
