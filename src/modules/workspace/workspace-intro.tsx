import styles from "./overview.module.css";

export function WorkspaceIntro() {
  return (
    <section className={styles.hero}>
      <div className={styles.copy}>
        <div className="caption text-accent max-md:text-[9px]">
          Your developer toolkit
        </div>
        <h1>Build. Experiment. Simplify.</h1>
        <p>
          A collection of interactive tools for your everyday development
          workflow. Fast, simple, and private by design.
        </p>
        <ul className={styles.traits}>
          <li>Privacy-first</li>
          <li>Instant results</li>
          <li>Browser-based</li>
        </ul>
      </div>
      <div className={styles.drawing}>
        <svg aria-hidden="true" viewBox="0 0 300 190">
          <g
            stroke="#a79bde"
            strokeWidth=".9"
            strokeDasharray="3 4"
            fill="none"
          >
            <path d="m17 151 218-126 M41 177 218-126 M53 29l216 125 M25 51l216 125 M151 7v172" />
          </g>
          {[
            [100, "#d9d3fa", "#c4b9ef", "#aca0df"],
            [73, "#ded9fb", "#bcb1eb", "#a397dc"],
            [46, "#ece8ff", "#c8bdf0", "#ada0e4"],
          ].map(([y, top, left, right]) => (
            <g
              key={y}
              transform={`translate(144 ${y})`}
              stroke="#8879c3"
              strokeWidth="1.15"
              strokeLinejoin="round"
            >
              <path d="M-65 0 0-35 65 0 0 35Z" fill={String(top)} />
              <path d="M-65 0 0 35v12l-65-35Z" fill={String(left)} />
              <path d="m0 35 65-35v12L0 47Z" fill={String(right)} />
            </g>
          ))}
          <g fill="none" stroke="#9b8acb" transform="translate(144 46)">
            <path d="m-42 0 42-22 42 22L0 22Z M-21-11l42 22 M-21 11 21-11" />
          </g>
          <g stroke="#9b8acb" fill="none">
            <path d="M209 76h25l12-12h18 M80 99H62l-13 13H28" />
            <circle cx="266" cy="64" r="2" />
            <circle cx="26" cy="112" r="2" />
          </g>
        </svg>
      </div>
    </section>
  );
}
