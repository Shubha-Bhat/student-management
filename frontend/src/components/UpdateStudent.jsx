
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { GET_STUDENTS } from "./StudentList";

const UPDATE_STUDENT = gql`
  mutation UpdateStudent($studentId: Int!, $input: UpdateStudentInput!) {
    updateStudent(studentId: $studentId, input: $input) {
      studentId
      firstName
      lastName
      email
      phone
      dateOfBirth
    }
  }
`;

export default function UpdateStudent({ student, onClose }) {
  const [formData, setFormData] = useState({
    firstName: student.firstName,
    lastName: student.lastName,
    email: student.email,
    phone: student.phone || "",
    dateOfBirth: student.dateOfBirth || ""
  });

  // Refresh all active student-list queries after updating
  const [updateStudent, { loading }] = useMutation(
    UPDATE_STUDENT,
    {
      refetchQueries: [GET_STUDENTS],
      awaitRefetchQueries: true
    }
  );

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      await updateStudent({
        variables: {
          studentId: student.studentId,
          input: {
            ...formData,
            phone: formData.phone || null,
            dateOfBirth: formData.dateOfBirth || null
          }
        }
      });

      alert("Student updated successfully!");

      if (onClose) {
        onClose();
      }
    } catch (error) {
      alert("Update failed: " + error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h3>Update Student</h3>

      <input
        name="firstName"
        value={formData.firstName}
        onChange={handleChange}
        required
      />

      <input
        name="lastName"
        value={formData.lastName}
        onChange={handleChange}
        required
      />

      <input
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        required
      />

      <input
        name="phone"
        value={formData.phone}
        onChange={handleChange}
      />

      <input
        name="dateOfBirth"
        type="date"
        value={formData.dateOfBirth}
        onChange={handleChange}
      />

      <button type="submit" disabled={loading}>
        {loading ? "Updating..." : "Save Changes"}
      </button>
    </form>
  );
}
