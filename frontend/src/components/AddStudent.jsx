
import { gql } from "@apollo/client";
import { useMutation } from "@apollo/client/react";
import { useState } from "react";
import { GET_STUDENTS } from "./StudentList";

const CREATE_STUDENT = gql`
  mutation CreateStudent($input: CreateStudentInput!) {
    createStudent(input: $input) {
      studentId
      firstName
      lastName
      email
      phone
    }
  }
`;

export default function AddStudent() {
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: ""
  });

  const [createStudent, { loading, error }] =
    useMutation(CREATE_STUDENT, {
      refetchQueries: [
        {
          query: GET_STUDENTS,
          variables: {
            page: 1,
            pageSize: 5
          }
        }
      ],
      awaitRefetchQueries: true
    });

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value
    });

    // Clear the error for the field being corrected
    setErrors({
      ...errors,
      [name]: ""
    });
  }

  // Validate all form fields
  function validateForm() {
    const newErrors = {};

    // First name
    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (!/^[A-Za-z ]+$/.test(formData.firstName.trim())) {
      newErrors.firstName = "Only letters are allowed";
    }

    // Last name
    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (!/^[A-Za-z ]+$/.test(formData.lastName.trim())) {
      newErrors.lastName = "Only letters are allowed";
    }

    // Email
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = "Enter a valid email address";
    }

    // Phone
    if (!formData.phone.trim()) {
      newErrors.phone = "Mobile number is required";
    } else if (!/^[6-9][0-9]{9}$/.test(formData.phone.trim())) {
      newErrors.phone = "Enter a valid 10-digit mobile number";
    }

    // Date of birth
    if (!formData.dateOfBirth) {
      newErrors.dateOfBirth = "Date of birth is required";
    } else {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const day = String(today.getDate()).padStart(2, "0");
      const todayString = `${year}-${month}-${day}`;

      if (formData.dateOfBirth > todayString) {
        newErrors.dateOfBirth = "Date of birth cannot be in the future";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  }

  // Submit form
  async function handleSubmit(e) {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      await createStudent({
        variables: {
          input: {
            ...formData,
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim()
          }
        }
      });

      alert("Student added successfully!");

      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        dateOfBirth: ""
      });

      setErrors({});

    } catch (err) {
      alert("Failed to add student: " + err.message);
    }
  }

  return (
    <div>
      <h2>Add Student</h2>

      <form onSubmit={handleSubmit} noValidate>

        <input
          name="firstName"
          placeholder="First Name"
          value={formData.firstName}
          onChange={handleChange}
        />
        {errors.firstName && (
          <p className="error-message">{errors.firstName}</p>
        )}

        <input
          name="lastName"
          placeholder="Last Name"
          value={formData.lastName}
          onChange={handleChange}
        />
        {errors.lastName && (
          <p className="error-message">{errors.lastName}</p>
        )}

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
        />
        {errors.email && (
          <p className="error-message">{errors.email}</p>
        )}

        <input
          name="phone"
          type="tel"
          placeholder="Mobile Number"
          maxLength="10"
          value={formData.phone}
          onChange={handleChange}
        />
        {errors.phone && (
          <p className="error-message">{errors.phone}</p>
        )}

        <input
          name="dateOfBirth"
          type="date"
          value={formData.dateOfBirth}
          onChange={handleChange}
        />
        {errors.dateOfBirth && (
          <p className="error-message">{errors.dateOfBirth}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Student"}
        </button>

      </form>

      {error && <p className="error-message">{error.message}</p>}
    </div>
  );
}
