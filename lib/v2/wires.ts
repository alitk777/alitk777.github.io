import { boxes, qa } from "./dom";

/**
 * Lays the patch-bay wires between module centres. The paths have no geometry in the markup, so this
 * runs in every mode (cinematic and calm) and again on every resize. The wires sit under the opaque
 * module cards, so only the stretch across a gap is ever visible.
 */
export function layWires() {
  const board = document.getElementById("v2ModBoard");
  const svg = document.getElementById("v2ModWires");
  if (!board || !svg) return () => {};
  const draw = () => {
    const nodes = qa<HTMLElement>(".v2-mod-node", board);
    const { w, h, b } = boxes(board, nodes);
    const at = new Map(nodes.map((n, i) => [n.dataset.id ?? "", b[i]]));
    svg.setAttribute("viewBox", `0 0 ${Math.round(w)} ${Math.round(h)}`);
    svg.setAttribute("width", String(Math.round(w)));
    svg.setAttribute("height", String(Math.round(h)));
    qa<SVGGElement>(".v2-mod-wire", svg).forEach((g) => {
      const A = at.get(g.dataset.a ?? "");
      const B = at.get(g.dataset.b ?? "");
      if (!A || !B) return;
      const ax = A.x + A.w / 2;
      const ay = A.y + A.h / 2;
      const bx = B.x + B.w / 2;
      const by = B.y + B.h / 2;
      // a soft cable: leaves horizontally, sags a little, arrives horizontally
      const mx = (ax + bx) / 2;
      const sag = Math.min(60, Math.hypot(bx - ax, by - ay) * 0.12);
      const d = `M${ax.toFixed(1)} ${ay.toFixed(1)} C${mx.toFixed(1)} ${(ay + sag).toFixed(1)} ${mx.toFixed(1)} ${(by + sag).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
      g.querySelectorAll("path").forEach((p) => p.setAttribute("d", d));
    });
  };
  draw();
  const ro = new ResizeObserver(() => draw());
  ro.observe(board);
  return () => ro.disconnect();
}
