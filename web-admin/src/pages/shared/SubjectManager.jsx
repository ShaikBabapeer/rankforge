const subjects = [
  { name: 'Physics', chapters: ['Kinematics', 'Work Power Energy'] },
  { name: 'Chemistry', chapters: ['Atomic Structure', 'Chemical Bonding'] }
];

export default function SubjectManager() {
  return (
    <section className="panel" id="subjects">
      <div className="panel-header">
        <h2>Subjects and Chapters</h2>
        <button>Add Subject</button>
      </div>
      <div className="subject-grid">
        {subjects.map((subject) => (
          <article className="subject-card" key={subject.name}>
            <h3>{subject.name}</h3>
            {subject.chapters.map((chapter) => (
              <p key={chapter}>{chapter}</p>
            ))}
          </article>
        ))}
      </div>
    </section>
  );
}

