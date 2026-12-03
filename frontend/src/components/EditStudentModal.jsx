import { useEffect } from "react";
import StudentForm from "./StudentForm.jsx";

export default function EditStudentModal({ student, onClose, onSave }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="edit-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">STUDENT RECORD</p>
            <h2 id="edit-title">Edit student</h2>
          </div>
          <button className="icon-button" aria-label="Close dialog" onClick={onClose}>×</button>
        </div>
        <StudentForm
          key={student._id}
          initialValue={student}
          onSubmit={onSave}
          onCancel={onClose}
          submitLabel="Save changes"
        />
      </section>
    </div>
  );
}
