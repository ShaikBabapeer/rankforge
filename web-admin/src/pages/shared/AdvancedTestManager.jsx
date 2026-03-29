const schedules = [
  {
    type: 'Daily',
    title: 'EAMCET Daily Drill',
    meta: '25 min • 12 questions • Physics / Chemistry / Mathematics'
  },
  {
    type: 'Weekly',
    title: 'Weekly Accuracy Builder',
    meta: '90 min • 45 questions • Mixed chapter coverage'
  },
  {
    type: 'Mock',
    title: 'Grand Mock Simulation',
    meta: '180 min • Section navigation • Review markers'
  }
];

export default function AdvancedTestManager() {
  return (
    <section className="panel" id="tests">
      <div className="panel-header">
        <div>
          <h2>Advanced Test System</h2>
          <p className="metric-hint">Generate daily, weekly, and mock tests from the growing question bank.</p>
        </div>
        <button>Generate Today&apos;s Tests</button>
      </div>

      <div className="subject-grid">
        {schedules.map((schedule) => (
          <article className="subject-card" key={schedule.type}>
            <p className="metric-label">{schedule.type}</p>
            <h3>{schedule.title}</h3>
            <p>{schedule.meta}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
