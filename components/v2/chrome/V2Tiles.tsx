// The tile mosaic is v2's transition language: the intro lifts it, the long-jump veil drops it.
export const V2_TILE_COLS = 10;
export const V2_TILE_ROWS = 6;

export function V2Tiles({ className }: { className: string }) {
  return (
    <div className={`v2-tiles ${className}`} aria-hidden="true">
      {Array.from({ length: V2_TILE_COLS * V2_TILE_ROWS }, (_, i) => (
        <span key={i} className="v2-tile" />
      ))}
    </div>
  );
}
