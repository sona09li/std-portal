import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar.jsx";
import StudentForm from "../components/StudentForm.jsx";
import EditStudentModal from "../components/EditStudentModal.jsx";
import api, { getErrorMessage } from "../api.js";

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [count, setCount] = useState(0);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refreshStudents = useCallback(async () => {
    const [studentResponse, countResponse] = await Promise.all([
      api.get("/students"),
      api.get("/students/count"),
    ]);
    setStudents(studentResponse.data);
    setCount(countResponse.data.count);
  }, []);

  useEffect(() => {
    refreshStudents()
      .catch((requestError) => setError(getErrorMessage(requestError)))
      .finally(() => setLoading(false));
  }, [refreshStudents]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;
    return students.filter((student) =>
      [student.name, student.registerNumber, student.department]
        .some((value) => value.toLowerCase().includes(query))
    );
  }, [search, students]);

  async function addStudent(values) {
    setError("");
    setNotice("");
    try {
      await api.post("/students", values);
      await refreshStudents();
      setNotice("Student added successfully.");
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    }
  }

  async function saveStudent(values) {
    setError("");
    setNotice("");
    try {
      await api.put(`/students/${editing._id}`, values);
      await refreshStudents();
      setEditing(null);
      setNotice("Student record updated.");
      return true;
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      return false;
    }
  }

  async function deleteStudent(student) {
    if (!window.confirm(`Delete ${student.name}'s record? This cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`/students/${student._id}`);
      await refreshStudents();
      setNotice("Student record deleted.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <>
      <Navbar />
      <main className="dashboard">
        <section className="page-intro">
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h1>Student directory</h1>
            <p className="intro-copy">A clear view of your campus community.</p>
          </div>
          <div className="date-chip"><span className="date-dot" /> Records at a glance</div>
        </section>

        <section className="summary-card">
          <div className="summary-icon" aria-hidden="true">✳</div>
          <div className="summary-content">
            <p>Total students</p>
            <strong>{loading ? "—" : count.toLocaleString()}</strong>
            <span>Student records in your directory</span>
          </div>
          <div className="summary-watermark" aria-hidden="true">C</div>
        </section>

        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {notice && <div className="alert alert-success" role="status">{notice}</div>}

        <section className="content-grid">
          <div className="panel directory-panel">
            <div className="section-heading directory-heading">
              <div>
                <p className="eyebrow">YOUR RECORDS</p>
                <h2>All students <span className="count-pill">{students.length}</span></h2>
              </div>
              <label className="search-box">
                <span aria-hidden="true">⌕</span>
                <input aria-label="Search students" type="search" placeholder="Search students…"
                  value={search} onChange={(event) => setSearch(event.target.value)} />
                <kbd>/</kbd>
              </label>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>STUDENT</th><th>PHONE</th><th>DEPARTMENT</th><th>REGISTER NO.</th><th>YEAR</th><th>ACTIONS</th></tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td className="table-message" colSpan="6">Loading student records…</td></tr>
                  ) : filteredStudents.length === 0 ? (
                    <tr><td className="table-message" colSpan="6">
                      {search ? "No students match your search." : "No student records yet. Add your first student to get started."}
                    </td></tr>
                  ) : filteredStudents.map((student) => (
                    <tr key={student._id}>
                      <td><div className="student-identity">
                        <span className="avatar">{student.name.trim().charAt(0).toUpperCase()}</span>
                        <span><strong>{student.name}</strong><small>{student.email}</small></span>
                      </div></td>
                      <td>{student.phone}</td>
                      <td><span className="department-tag">{student.department}</span></td>
                      <td className="register-number">{student.registerNumber}</td>
                      <td>{student.yearOfStudy}</td>
                      <td><div className="row-actions">
                        <button className="text-button" onClick={() => setEditing(student)}>Edit</button>
                        <button className="text-button text-danger" onClick={() => deleteStudent(student)}>Delete</button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="table-footer">
              <span>Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students</span>
              <span>Directory updates in real time</span>
            </div>
          </div>

          <aside className="panel add-panel">
            <div className="section-heading">
              <div><p className="eyebrow">NEW RECORD</p><h2>Add a student</h2></div>
              <span className="add-icon" aria-hidden="true">＋</span>
            </div>
            <p className="panel-copy">Enter the student's details below to add them to your directory.</p>
            <StudentForm onSubmit={addStudent} submitLabel="Add student" />
          </aside>
        </section>
        <footer className="page-footer"><span>CampusDesk</span><span>Student administration, made simple.</span></footer>
      </main>
      {editing && <EditStudentModal student={editing} onClose={() => setEditing(null)} onSave={saveStudent} />}
    </>
  );
}
