
import { gql } from "@apollo/client";
import { useQuery, useMutation } from "@apollo/client/react";
import { useState } from "react";
import UpdateStudent from "./UpdateStudent";

export const GET_STUDENTS = gql`
  query GetStudents($page: Int!, $pageSize: Int!, $lastName: String) {
    students(page: $page, pageSize: $pageSize, lastName: $lastName) {
      students {
        studentId
        firstName
        lastName
        email
        phone
        dateOfBirth
      }
      totalCount
      currentPage
      pageSize
      totalPages
    }
  }
`;

const DELETE_STUDENT = gql`
  mutation DeleteStudent($studentId: Int!) {
    deleteStudent(studentId: $studentId)
  }
`;

export default function StudentList() {
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchName, setSearchName] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const { loading, error, data } = useQuery(GET_STUDENTS, {
    variables: {
      page: currentPage,
      pageSize: 5,
      lastName: searchName || null
    }
  });

  // Refetch the active student-list query after deletion
  const [deleteStudent, { loading: deleting }] = useMutation(
    DELETE_STUDENT,
    {
      refetchQueries: [GET_STUDENTS],
      awaitRefetchQueries: true
    }
  );

  async function handleDelete(studentId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteStudent({
        variables: {
          studentId: studentId
        }
      });

      alert("Student deleted successfully!");
    } catch (error) {
      alert("Delete failed: " + error.message);
    }
  }

  if (loading) {
    return <p>Loading students...</p>;
  }

  if (error) {
    return <p>Error: {error.message}</p>;
  }

  const studentData = data.students.students;
  const totalPages = data.students.totalPages;

  return (
    <div>
      <h2>Student List</h2>

      <div className="search-container">
        <input
          type="text"
          className="search-input"
          placeholder="Search by last name..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <button
          className="search-button"
          onClick={() => {
            setCurrentPage(1);
            setSearchName(searchInput.trim());
          }}
        >
          Search
        </button>

        <button
          className="clear-button"
          onClick={() => {
            setSearchInput("");
            setSearchName("");
            setCurrentPage(1);
          }}
        >
          Clear
        </button>
      </div>

      <p>Total Students: {data.students.totalCount}</p>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>First Name</th>
            <th>Last Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {studentData.map((student) => (
            <tr key={student.studentId}>
              <td>{student.studentId}</td>
              <td>{student.firstName}</td>
              <td>{student.lastName}</td>
              <td>{student.email}</td>
              <td>{student.phone || "-"}</td>
              <td>
                <button
                  onClick={() => setSelectedStudent(student)}
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDelete(student.studentId)}
                  disabled={deleting}
                >
                  {deleting ? "Deleting..." : "Delete"}
                </button>
              </td>
            </tr>
          ))}

          {studentData.length === 0 && (
            <tr>
              <td colSpan="6">No students found.</td>
            </tr>
          )}
        </tbody>
      </table>

      <div>
        <button
          onClick={() => setCurrentPage(currentPage - 1)}
          disabled={currentPage === 1}
        >
          Previous
        </button>

        <span style={{ margin: "0 15px" }}>
          Page {data.students.currentPage} of {totalPages}
        </span>

        <button
          onClick={() => setCurrentPage(currentPage + 1)}
          disabled={currentPage >= totalPages || totalPages === 0}
        >
          Next
        </button>
      </div>

      {selectedStudent && (
        <div>
          <UpdateStudent
            student={selectedStudent}
            onClose={() => setSelectedStudent(null)}
          />

          <button onClick={() => setSelectedStudent(null)}>
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
