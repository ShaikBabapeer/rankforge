const weakChapters = [
  { name: 'Electrostatics', accuracy: '58%' },
  { name: 'Organic Reaction Basics', accuracy: '61%' },
  { name: 'Permutation and Combination', accuracy: '65%' }
];

const studentRankings = [
  { rank: 1, name: 'Sneha Varma', college: 'Alpha Junior College', score: '91.4%' },
  { rank: 2, name: 'Akhil Reddy', college: 'Sigma Inter Campus', score: '88.7%' },
  { rank: 3, name: 'Rahul Teja', college: 'Alpha Junior College', score: '86.9%' }
];

const collegeRankings = [
  { rank: 1, name: 'Alpha Junior College', score: '87.8%' },
  { rank: 2, name: 'Sigma Inter Campus', score: '84.2%' },
  { rank: 3, name: 'Vertex Academy', score: '82.7%' }
];

export default function AnalyticsLeaderboard() {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2>Analytics and Leaderboards</h2>
          <p className="metric-hint">Student analytics, weak chapter detection, and ranking snapshots for Phase 3.</p>
        </div>
      </div>

      <div className="leaderboard-grid">
        <article className="subject-card">
          <h3>Weak Chapters</h3>
          {weakChapters.map((chapter) => (
            <div className="table-row compact" key={chapter.name}>
              <span>{chapter.name}</span>
              <strong>{chapter.accuracy}</strong>
            </div>
          ))}
        </article>

        <article className="subject-card">
          <h3>Student Rank</h3>
          {studentRankings.map((student) => (
            <div className="table-row compact" key={student.rank}>
              <span>
                #{student.rank} {student.name}
              </span>
              <strong>{student.score}</strong>
            </div>
          ))}
        </article>

        <article className="subject-card">
          <h3>College Rank</h3>
          {collegeRankings.map((college) => (
            <div className="table-row compact" key={college.rank}>
              <span>
                #{college.rank} {college.name}
              </span>
              <strong>{college.score}</strong>
            </div>
          ))}
        </article>
      </div>
    </section>
  );
}
