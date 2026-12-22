import { v2Copy, v2Id, v2Modules, v2Wires } from "@/content/v2";
import { V2Head } from "../shared/V2Head";

// 09 · toolkit. A patch bay lying flat on the desk tilts up to face the camera; the wires plug in one by
// one and light starts running between the modules. Wires sit under the opaque module cards, so a line
// is only ever visible in the gaps and never crosses a word.
export function V2Modules() {
  return (
    <section className="v2-ch v2-mod" id={v2Id("modules")}>
      <div className="v2-in v2-mod-in">
        <V2Head ch="modules" kicker={v2Copy.modules.kicker} headline={v2Copy.modules.headline} mark="wired together." />
        <div className="v2-mod-board" id="v2ModBoard">
          <svg className="v2-mod-wires" id="v2ModWires" aria-hidden="true">
            {v2Wires.map(([a, b]) => (
              <g key={`${a}-${b}`} className="v2-mod-wire" data-a={a} data-b={b}>
                <path className="v2-mod-w-base" pathLength={100} />
                <path className="v2-run-path v2-mod-w-run" pathLength={100} />
              </g>
            ))}
          </svg>
          {v2Modules.map((m) => (
            <div key={m.id} className={`v2-mod-node v2-f-${m.c}`} data-id={m.id} style={{ gridArea: m.id }}>
              <p className="v2-mod-h">
                <i className="v2-mod-led v2-a" aria-hidden="true" />
                <b>{m.group}</b>
                <span className="v2-mono">{m.items.length}</span>
              </p>
              <ul>
                {m.items.map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
