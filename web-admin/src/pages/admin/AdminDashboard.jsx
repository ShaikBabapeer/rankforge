import MetricCard from '../../components/MetricCard';

const colleges = [
  { name: 'Alpha Junior College', code: 'RANK-001', students: 420 },
  { name: 'Sigma Inter Campus', code: 'RANK-002', students: 367 }
];

export default function AdminDashboard() {
  return (
    <>
      <section className="metrics" id="overview">
        <MetricCard label="Total Colleges" value="42" hint="Across AP and Telangana" />
        <MetricCard label="Active Students" value="12,480" hint="7-day active window" />
        <MetricCard label="System Statistics" value="1,820 tests" hint="Phase 1 base analytics" />
      </section>

      <section className="panel">
        <div className="panel-header">
          <h2>College Management</h2>
          <button>Add College</button>
        </div>
        <div className="table-list">
          {colleges.map((college) => (
            <div className="table-row" key={college.code}>
              <div>
                <strong>{college.name}</strong>
                <p>{college.code}</p>
              </div>
              <span>{college.students} students</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

