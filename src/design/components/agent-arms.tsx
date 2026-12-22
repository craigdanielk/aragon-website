import { useId, type ReactNode } from "react";
import { cx } from "./cx";

/*
 * Every agent has a coat of arms: a cloth colour, a division of the field, and a charge
 * (the emblem) that says what the job is. The portrait is a figure wearing those arms.
 * All drawn here in code. Colours come from the data-agent scope set by the wrapper.
 */

type Division =
  | "paly" | "barry" | "bendy" | "chevronny" | "chequy" | "quarterly" | "saltire" | "cross" | "gyronny"
  | "lozengy" | "wavy" | "fess" | "dancetty" | "pily" | "bend" | "chief" | "bordure" | "mount" | "semy" | "perpale";
type Helm = "great" | "bascinet" | "barbute" | "kettle" | "hood" | "crown" | "coronet" | "visor" | "bonnet";
type Charge = keyof typeof charges;

interface Arms {
  division: Division;
  charge: Charge;
  helm: Helm;
  /** The second colour of the cloth. */
  metal: "paper" | "ink";
  /** Used as the alt text. */
  blazon: string;
}

const s = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const f = { fill: "currentColor" } as const;

const charges = {
  crown: <path {...f} d="M3 19V7l5 4 4-7 4 7 5-4v12z" />,
  shield: <><path {...s} d="M4 4h16v8c0 5-4 7-8 9-4-2-8-4-8-9z" /><path {...f} d="M9 8h6v3.5c0 2-1.5 3-3 3.8-1.5-.8-3-1.8-3-3.8z" /></>,
  cart: <><path {...s} d="M2 4h3l2.5 11h11L21 7H6" /><circle {...f} cx="9" cy="19.5" r="2" /><circle {...f} cx="17" cy="19.5" r="2" /></>,
  hammer: <><path {...f} d="M4 3h13l3 3.5L17 10H4z" /><path {...f} d="M9.5 10h4v11h-4z" /></>,
  prism: <><path {...s} d="M12 4l8 15H4z" /><path {...s} d="M1.5 13l6-1.5M16.5 11l6-1M17.5 14h5" /></>,
  quill: <><path {...f} d="M21 2C12 3 6 8 5 17l2 2c8-1 13-8 14-17z" /><path {...s} d="M3 22L12 11" /></>,
  star: <path {...f} d="M12 1l2.5 8.5L23 12l-8.5 2.5L12 23l-2.5-8.5L1 12l8.5-2.5z" />,
  trumpet: <><path {...f} d="M2 10h9l9-6v16l-9-6H2z" /><path {...s} d="M6 14v6h4" /></>,
  arrow: <><path {...s} d="M4 20L19 5" /><path {...f} d="M21 3l-2 10-8-8z" /><path {...s} d="M3 15v6h6" /></>,
  eye: <><path {...s} d="M2 12c4-7 16-7 20 0-4 7-16 7-20 0z" /><circle {...f} cx="12" cy="12" r="3.5" /></>,
  book: <><path {...f} d="M2 5c4-1.5 7-1 9 1v14c-2-2-5-2.5-9-1z" /><path {...f} d="M22 5c-4-1.5-7-1-9 1v14c2-2 5-2.5 9-1z" /></>,
  lens: <><circle {...s} cx="10" cy="10" r="7" /><path {...s} strokeWidth="3.5" d="M16 16l5 5" /></>,
  ship: <><path {...f} d="M2 15h20l-4 6H6z" /><path {...f} d="M11 2v11H4c0-5 3-9 7-11zM13 4c4 1 6 5 6 9h-6z" /></>,
  axe: <><path {...f} d="M10 2h3v20h-3z" /><path {...f} d="M13 4c5-1 8 1 9 5-1 4-4 5-9 4z" /></>,
  flag: <><path {...f} d="M4 2h3v20H4z" /><path {...f} d="M7 3h14l-4 4.5L21 12H7z" /></>,
  scales: <><path {...s} d="M12 3v18M7 21h10M4 6h16" /><path {...f} d="M0.5 14L4 6l3.5 8c-1.5 2.5-5.5 2.5-7 0zM16.5 14L20 6l3.5 8c-1.5 2.5-5.5 2.5-7 0z" /></>,
  bell: <><path {...f} d="M12 2c5 0 7 4 7 9v4l2 3H3l2-3v-4c0-5 2-9 7-9z" /><circle {...f} cx="12" cy="20.5" r="2" /></>,
  globe: <><circle {...s} cx="12" cy="12" r="9.5" /><path {...s} strokeWidth="1.8" d="M2.5 12h19M12 2.5c-5 5-5 14 0 19 5-5 5-14 0-19z" /></>,
  bars: <path {...f} d="M3 13h4v8H3zM10 8h4v13h-4zM17 3h4v18h-4z" />,
  horn: <path {...f} d="M3 5c9 0 16 4 18 14l-5 1C15 13 10 10 3 10z" />,
} satisfies Record<string, ReactNode>;

export const agentArms: Record<string, Arms> = {
  sovereign: { division: "chief", charge: "crown", helm: "crown", metal: "ink", blazon: "an amber coat with a dark band across the top, bearing a crown" },
  forge: { division: "chevronny", charge: "hammer", helm: "kettle", metal: "ink", blazon: "a red coat with dark chevrons, bearing a hammer" },
  prism: { division: "pily", charge: "prism", helm: "visor", metal: "paper", blazon: "a purple coat split by pale wedges, bearing a prism" },
  scribe: { division: "barry", charge: "quill", helm: "hood", metal: "paper", blazon: "an indigo coat ruled like paper, bearing a quill" },
  compass: { division: "cross", charge: "star", helm: "kettle", metal: "paper", blazon: "a teal coat with a pale cross, bearing a compass star" },
  aragon: { division: "paly", charge: "trumpet", helm: "bonnet", metal: "ink", blazon: "a green coat with four dark upright bars, bearing a trumpet" },
  deliver: { division: "bend", charge: "arrow", helm: "bascinet", metal: "paper", blazon: "a leaf green coat with one pale diagonal, bearing an arrow" },
  recon: { division: "lozengy", charge: "eye", helm: "barbute", metal: "ink", blazon: "an orange coat of dark diamonds, bearing an open eye" },
  lore: { division: "bordure", charge: "book", helm: "hood", metal: "ink", blazon: "a violet coat with a dark border, bearing an open book" },
  sage: { division: "wavy", charge: "lens", helm: "hood", metal: "paper", blazon: "a blue coat crossed by pale waves, bearing a lens" },
  kira: { division: "chequy", charge: "ship", helm: "bonnet", metal: "paper", blazon: "a pink and pale chequered coat, bearing a ship" },
  executor: { division: "saltire", charge: "axe", helm: "great", metal: "ink", blazon: "a sea green coat with a dark diagonal cross, bearing an axe" },
  planner: { division: "mount", charge: "flag", helm: "visor", metal: "ink", blazon: "a yellow coat with dark hills at its foot, bearing a flag" },
  verify: { division: "quarterly", charge: "scales", helm: "barbute", metal: "paper", blazon: "a pale blue and white quartered coat, bearing scales" },
  heartbeat: { division: "fess", charge: "bell", helm: "bascinet", metal: "paper", blazon: "a rose coat with one broad pale band, bearing a bell" },
  atlas: { division: "semy", charge: "globe", helm: "great", metal: "paper", blazon: "a blue coat scattered with pale points, bearing a globe" },
  "meta-sovereign": { division: "gyronny", charge: "shield", helm: "crown", metal: "ink", blazon: "a bronze and dark coat turning from its centre, bearing a shield within a shield" },
  "sovereign-r17": { division: "perpale", charge: "cart", helm: "coronet", metal: "ink", blazon: "a russet coat, half dark, bearing a cart" },
  pulse: { division: "dancetty", charge: "bars", helm: "visor", metal: "paper", blazon: "a magenta coat with pale zigzags, bearing rising bars" },
};

/** Draws the second colour of a division over the box x, y, w, h. */
function Field({ type, x, y, w, h }: { type: Division; x: number; y: number; w: number; h: number }) {
  const cx0 = x + w / 2;
  const cy0 = y + h / 2;
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  const poly = (pts: [number, number][]) => pts.map(([a, b]) => `${x + a * w},${y + b * h}`).join(" ");

  switch (type) {
    case "paly":
      return range(4).map((i) => <rect key={i} x={x + (w / 9) * (1 + i * 2)} y={y} width={w / 9} height={h} />);
    case "barry":
      return range(4).map((i) => <rect key={i} x={x} y={y + (h / 8) * (i * 2 + 1)} width={w} height={h / 8} />);
    case "bendy":
      return range(5).map((i) => <polygon key={i} points={poly([[i * 0.4 - 0.8, 0], [i * 0.4 - 0.6, 0], [i * 0.4 + 0.4, 1], [i * 0.4 + 0.2, 1]])} />);
    case "bend":
      return <polygon points={poly([[0, 0], [0.32, 0], [1, 0.7], [1, 1], [0.7, 1], [0, 0.3]])} />;
    case "chevronny":
      return range(3).map((i) => {
        const t = i * 0.42 - 0.02;
        return <polygon key={i} points={poly([[0, t + 0.42], [0.5, t], [1, t + 0.42], [1, t + 0.62], [0.5, t + 0.2], [0, t + 0.62]])} />;
      });
    case "chequy":
      return range(6).flatMap((r) => range(6).filter((c) => (r + c) % 2).map((c) => <rect key={`${r}${c}`} x={x + (w / 6) * c} y={y + (h / 6) * r} width={w / 6 + 0.1} height={h / 6 + 0.1} />));
    case "quarterly":
      return <><rect x={cx0} y={y} width={w / 2} height={h / 2} /><rect x={x} y={cy0} width={w / 2} height={h / 2} /></>;
    case "perpale":
      return <rect x={cx0} y={y} width={w / 2} height={h} />;
    case "saltire":
      return <><polygon points={poly([[0, 0], [0.2, 0], [1, 0.8], [1, 1], [0.8, 1], [0, 0.2]])} /><polygon points={poly([[1, 0], [0.8, 0], [0, 0.8], [0, 1], [0.2, 1], [1, 0.2]])} /></>;
    case "cross":
      return <><rect x={cx0 - w * 0.12} y={y} width={w * 0.24} height={h} /><rect x={x} y={cy0 - w * 0.12} width={w} height={w * 0.24} /></>;
    case "gyronny":
      return <><polygon points={poly([[0.5, 0.5], [0, 0], [0.5, 0]])} /><polygon points={poly([[0.5, 0.5], [1, 0], [1, 0.5]])} /><polygon points={poly([[0.5, 0.5], [1, 1], [0.5, 1]])} /><polygon points={poly([[0.5, 0.5], [0, 1], [0, 0.5]])} /></>;
    case "lozengy":
      return range(4).flatMap((r) => range(5).map((c) => {
        const mx = x + (w / 4) * c;
        const my = y + (h / 3) * r;
        return <polygon key={`${r}${c}`} points={`${mx},${my - h / 6} ${mx + w / 8},${my} ${mx},${my + h / 6} ${mx - w / 8},${my}`} />;
      }));
    case "wavy":
      return range(4).map((i) => {
        const t = y + (h / 8) * (i * 2 + 1);
        const q = w / 4;
        const a = h / 9;
        const d = h / 8;
        return <path key={i} d={`M${x} ${t}q${q / 2} ${-a} ${q} 0t${q} 0t${q} 0t${q} 0v${d}q${-q / 2} ${a} ${-q} 0t${-q} 0t${-q} 0t${-q} 0z`} />;
      });
    case "fess":
      return <rect x={x} y={y + h * 0.3} width={w} height={h * 0.4} />;
    case "dancetty":
      return range(3).map((r) => {
        const t = 0.05 + r * 0.36;
        const n = 5;
        const top = range(n * 2 + 1).map((i): [number, number] => [i / (n * 2), t + (i % 2 ? 0.13 : 0)]);
        const bottom = [...top].reverse().map(([a, b]): [number, number] => [a, b + 0.15]);
        return <polygon key={r} points={poly([...top, ...bottom])} />;
      });
    case "pily":
      return range(3).map((i) => <polygon key={i} points={poly([[i / 3 + 0.02, 0], [(i + 1) / 3 - 0.02, 0], [(i + 0.5) / 3, 0.98]])} />);
    case "chief":
      return <rect x={x} y={y} width={w} height={h * 0.36} />;
    case "bordure":
      return <path fillRule="evenodd" d={`M${x} ${y}h${w}v${h}h${-w}zM${x + w * 0.15} ${y + w * 0.15}h${w * 0.7}v${h - w * 0.3}h${-w * 0.7}z`} />;
    case "mount":
      return <path d={`M${x} ${y + h}V${y + h * 0.72}Q${x + w * 0.22} ${y + h * 0.4} ${x + w * 0.44} ${y + h * 0.7}Q${x + w * 0.72} ${y + h * 0.28} ${x + w} ${y + h * 0.62}V${y + h}z`} />;
    case "semy":
      return range(5).flatMap((r) => range(5).map((c) => <circle key={`${r}${c}`} cx={x + (w / 5) * (c + (r % 2 ? 0.95 : 0.45))} cy={y + (h / 5) * (r + 0.5)} r={w * 0.045} />));
  }
}

const metalFill = { paper: "fill-arms-paper", ink: "fill-arms-ink" } as const;
const SHIELD = "M2 2H46V28C46 42 36 50 24 55C12 50 2 42 2 28Z";

export interface AgentFigureProps {
  slug: string;
  /** Names the image for screen readers. Leave out when the agent's name is already next to it. */
  label?: string;
  className?: string;
}

/** The shield alone. Use it from 20px up to about 64px, where a portrait would turn to mush. */
export function AgentArms({ slug, label, className }: AgentFigureProps) {
  const id = useId();
  const arms = agentArms[slug];
  if (!arms) return null;
  return (
    <svg viewBox="0 0 48 57" data-agent={slug} className={cx("shrink-0", className)} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <clipPath id={id}><path d={SHIELD} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d={SHIELD} className="fill-agent-solid" />
        <g className={metalFill[arms.metal]}><Field type={arms.division} x={2} y={2} w={44} h={53} /></g>
      </g>
      {/* Light on dark and dark on light, so a dark coat keeps its outline in either theme. */}
      <path d={SHIELD} fill="none" strokeWidth="2.5" className="stroke-fg" />
      <circle cx="24" cy="25" r="14" className="fill-arms-paper stroke-arms-ink" strokeWidth="2" />
      <g transform="translate(14.4 15.4) scale(0.8)" className="text-arms-ink">{charges[arms.charge]}</g>
    </svg>
  );
}

const Eyes = ({ y, gap = 14 }: { y: number; gap?: number }) => (
  <g className="fill-signal">
    <rect x={100 - gap - 5} y={y} width="10" height="5" rx="1" />
    <rect x={100 + gap - 5} y={y} width="10" height="5" rx="1" />
  </g>
);

const line = { className: "stroke-arms-ink", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Head({ helm }: { helm: Helm }) {
  const steel = "fill-arms-steel stroke-arms-ink";
  const shade = "fill-arms-steel-dark";
  const ink = "fill-arms-ink";
  const cloth = "fill-agent-solid stroke-arms-ink";
  switch (helm) {
    case "great":
    case "crown":
      return (
        <>
          <path {...line} className={steel} d="M62 54Q100 42 138 54V114Q100 142 62 114Z" />
          <path className={shade} d="M103 49Q122 50 136.5 55V113Q122 124 103 127Z" />
          <path {...line} fill="none" d="M100 49V74M100 92V127" />
          <rect x="66" y="75" width="68" height="13" rx="2" className={ink} />
          <Eyes y={79} />
          <g className={ink}>{[0, 1, 2].flatMap((r) => [76, 86, 114, 124].map((c) => <circle key={`${r}${c}`} cx={c} cy={100 + r * 8} r="1.8" />))}</g>
          {helm === "crown" && (
            <>
              <path {...line} className={cloth} d="M58 58L52 20L75 38L100 10L125 38L148 20L142 58Q100 44 58 58Z" />
              <g className="fill-arms-paper stroke-arms-ink" strokeWidth="2"><circle cx="52" cy="18" r="5" /><circle cx="100" cy="9" r="6" /><circle cx="148" cy="18" r="5" /></g>
            </>
          )}
        </>
      );
    case "bascinet":
    case "coronet":
      return (
        <>
          <path {...line} className={steel} d="M100 20C128 38 139 68 138 104Q132 134 100 138Q68 134 62 104C61 68 72 38 100 20Z" />
          <path className={shade} d="M103 25C125 42 136 70 136 104Q130 131 103 136Z" />
          <path {...line} className={steel} d="M64 74Q100 62 136 74L138 98Q126 122 100 130Q74 122 62 98Z" />
          <path className={ink} d="M69 80Q100 70 131 80V90Q100 82 69 90Z" />
          <Eyes y={80} />
          <g className={ink}>{[80, 90, 110, 120].map((c) => <rect key={c} x={c - 1.5} y="98" width="3" height="13" rx="1.5" />)}</g>
          {helm === "coronet" && <path {...line} className={cloth} d="M64 62L58 34L80 47L100 28L120 47L142 34L136 62Q100 50 64 62Z" />}
        </>
      );
    case "barbute":
      return (
        <>
          <path {...line} className={steel} d="M100 28C132 28 142 56 139 90L132 136L100 140L68 136L61 90C58 56 68 28 100 28Z" />
          <path className={shade} d="M103 30C130 32 139.5 58 137 90L130.5 134L103 138Z" />
          <path className={ink} d="M69 74H131Q134 90 126 93L110 95V140H90V95L74 93Q66 90 69 74Z" />
          <Eyes y={81} />
          <path {...line} fill="none" d="M100 28V66" />
        </>
      );
    case "kettle":
      return (
        <>
          <path {...line} className={ink} d="M70 72H130V112Q100 144 70 112Z" />
          <Eyes y={88} />
          <path {...line} className={steel} d="M72 116Q100 134 128 116V128Q100 146 72 128Z" />
          <path {...line} className={steel} d="M66 70Q66 30 100 28Q134 30 134 70Z" />
          <path className={shade} d="M103 30Q132 33 132.5 68H103Z" />
          <path {...line} className={steel} d="M42 80Q56 66 100 65Q144 66 158 80Q130 78 100 78Q70 78 42 80Z" />
        </>
      );
    case "hood":
      return (
        <>
          <path {...line} className={cloth} d="M100 18C140 24 152 74 148 146L100 160L52 146C48 74 60 24 100 18Z" />
          <path className="fill-arms-ink opacity-20" d="M104 20C139 28 150 76 146.5 145L118 153C136 110 132 48 104 20Z" />
          <path {...line} className={ink} d="M100 48C126 50 130 82 126 106Q118 134 100 138Q82 134 74 106C70 82 74 50 100 48Z" />
          <Eyes y={86} gap={12} />
        </>
      );
    case "visor":
      return (
        <>
          <path {...line} className={steel} d="M62 92C62 48 78 32 100 32C122 32 138 48 138 92Q138 132 100 138Q62 132 62 92Z" />
          <path className={shade} d="M103 34C122 36 136 52 136 92Q136 129 103 136Z" />
          <rect {...line} x="56" y="70" width="88" height="28" rx="6" className={`${ink} stroke-arms-ink`} />
          <Eyes y={82} gap={18} />
          <path {...line} fill="none" d="M88 118H112M91 125H109" />
          <path {...line} className={cloth} d="M94 34V14Q100 8 106 14V34Z" />
        </>
      );
    case "bonnet":
      return (
        <>
          <path {...line} className={steel} d="M66 58H134V106Q124 134 100 138Q76 134 66 106Z" />
          <path className={shade} d="M103 60H132.5V106Q123 131 103 136Z" />
          <path className={ink} d="M69 76H131V88H69Z" />
          <Eyes y={79.5} />
          <path {...line} fill="none" d="M88 114Q100 120 112 114" />
          <path {...line} className="fill-arms-paper" d="M126 40C140 10 164 0 180 8C174 16 166 38 140 52Z" />
          <path {...line} className={cloth} d="M56 66C44 40 78 22 120 28C148 32 154 50 144 66Q100 54 56 66Z" />
        </>
      );
  }
}

/** The full figure. Give it at least 96px; below that use AgentArms. */
export function AgentPortrait({ slug, label, className }: AgentFigureProps) {
  const id = useId();
  const arms = agentArms[slug];
  if (!arms) return null;
  const COAT = "M14 242V190C14 166 34 156 62 150L100 166L138 150C166 156 186 166 186 190V242Z";
  return (
    <svg viewBox="0 0 200 240" data-agent={slug} className={cx("block", className)} role={label ? "img" : undefined} aria-label={label ? `${label}, a figure in armour wearing ${arms.blazon}` : undefined} aria-hidden={label ? undefined : true}>
      <clipPath id={id}><path d={COAT} /></clipPath>
      <path d="M82 120H118V160H82Z" className="fill-arms-steel-dark" />
      <g clipPath={`url(#${id})`}>
        <path d={COAT} className="fill-agent-solid" />
        <g className={metalFill[arms.metal]}><Field type={arms.division} x={14} y={150} w={172} h={96} /></g>
        <path d="M14 150H46V242H14ZM154 150H186V242H154Z" className="fill-arms-ink opacity-25" />
        <path d="M46 154V242M154 154V242" {...line} fill="none" />
      </g>
      <path d={COAT} {...line} fill="none" />
      <path {...line} className="fill-arms-ink stroke-arms-ink" d="M62 150L100 170L138 150L128 138H72Z" />
      <Head helm={arms.helm} />
      <circle cx="100" cy="207" r="25" className="fill-arms-paper stroke-arms-ink" strokeWidth="3" />
      <g transform="translate(83.8 190.8) scale(1.35)" className="text-arms-ink">{charges[arms.charge]}</g>
    </svg>
  );
}
