import { useState } from "react";

const emptyStudent = {
  name: "",
  email: "",
  phone: "",
  department: "",
  registerNumber: "",
  yearOfStudy: "",
};

const fields = [
  { name: "name", label: "Student name", placeholder: "e.g. Maya Chen" },
  { name: "email", label: "Email address", placeholder: "maya@college.edu", type: "email" },
  { name: "phone", label: "Phone number", placeholder: "+1 555 000 0000", type: "tel" },
  { name: "department", label: "Department", placeholder: "e.g. Computer Science" },
  { name: "registerNumber", label: "Register number", placeholder: "e.g. CS2024001" },
  { name: "yearOfStudy", label: "Year of study", placeholder: "e.g. 2nd Year" },
];

export default function StudentForm({
  initialValue = emptyStudent,
  onSubmit,
  onCancel,
  submitLabel = "Add student",
}) {
  const [form, setForm] = useState(() => ({ ...emptyStudent, ...initialValue }));
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      const succeeded = await onSubmit(form);
      if (succeeded !== false) setForm({ ...emptyStudent });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="student-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        {fields.map((field) => (
          <label className="field" key={field.name}>
            <span>{field.label}</span>
            <input
              required
              type={field.type || "text"}
              name={field.name}
              placeholder={field.placeholder}
              value={form[field.name]}
              onChange={updateField}
              maxLength={field.name === "email" ? 254 : 120}
            />
          </label>
        ))}
      </div>
      <div className="form-actions">
        {onCancel && (
          <button type="button" className="button button-quiet" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button className="button button-primary" disabled={submitting}>
          {submitting ? "Saving…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
