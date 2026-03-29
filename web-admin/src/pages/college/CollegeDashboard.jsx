import MetricCard from '../../components/MetricCard';

const students = [
  { name: 'Akhil Reddy', performance: '81%' },
  { name: 'Sneha Varma', performance: '88%' },
  { name: 'Rahul Teja', performance: '77%' }
];

export default function CollegeDashboard() {
  return (
    <>
      <section className="metrics" id="overview">
        <MetricCard label="Total Students" value="1,280" hint="Current admissions" />
        <MetricCard label="Test Participation" value="74%" hint="Last 7 days" />
        <MetricCard label="Performance Reports" value="83.2%" hint="Average chapter-test score" />
      </section>

      <section className="panel" id="students">
        <div className="panel-header">
          <h2>Student List</h2>
          <button>Add Student</button>
        </div>
        <div className="table-list">
          {students.map((student) => (
            <div className="table-row" key={student.name}>
              <strong>{student.name}</strong>
              <span>{student.performance}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

