const steps = [
  {
    number: '01',
    title: 'Consult',
    description: 'We start with a deep discovery session to understand workflows, bottlenecks, and automation opportunities.',
    icon: (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M15 15h18a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H23l-8 6V18a3 3 0 0 1 3-3Z" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Implement',
    description: 'Our engineers build and integrate tailored AI and automation solutions directly into existing systems.',
    icon: (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="M24 13v3m0 16v3m11-11h-3m-16 0h-3m18.8-7.8-2.1 2.1m-11.4 11.4-2.1 2.1m15.6 0-2.1-2.1M17.4 17.4l-2.1-2.1" />
        <circle cx="24" cy="24" r="8" />
        <circle cx="24" cy="24" r="2.5" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Scale',
    description: 'We monitor, optimize, and scale automation to support business growth.',
    icon: (
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path d="m13 31 9-9 6 6 10-12m-8 0h8v8" />
      </svg>
    ),
  },
]

export default function HomeProcess() {
  return (
    <section className="home-process-section">
      <div className="page-shell">
        <header className="home-process-heading">
          <span className="eyebrow">Our Process</span>
          <h2>How It Works</h2>
          <p>Three simple steps to transform your business with<br className="home-process-desktop-break" /> intelligent automation.</p>
        </header>
      </div>
        <div className="home-process-track">
          <svg className="home-process-curve" viewBox="0 0 1000 420" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="home-process-gradient" x1="0" x2="1">
                <stop offset="0%" stopColor="#9b82c9" />
                <stop offset="50%" stopColor="#37c9bb" />
                <stop offset="100%" stopColor="#9b82c9" />
              </linearGradient>
            </defs>
            <path id="home-process-curve-path" d="M0 335 C105 310 126 222 220 190 S402 230 500 260 S704 235 800 182 S914 137 1000 130" />
            <g className="home-process-moving-point">
              <animateMotion dur="8s" repeatCount="indefinite" calcMode="paced">
                <mpath href="#home-process-curve-path" />
              </animateMotion>
              <circle className="home-process-point-glow" r="11" />
              <circle className="home-process-point-core" r="4.5" />
            </g>
          </svg>
          {steps.map((step, index) => (
            <article className={`home-process-step home-process-step-${index + 1}`} key={step.number}>
              <span className="home-process-number" aria-hidden="true">{step.number}</span>
              <div className="home-process-copy">
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
              <div className="home-process-icon" aria-hidden="true">{step.icon}</div>
            </article>
          ))}
        </div>
    </section>
  )
}
