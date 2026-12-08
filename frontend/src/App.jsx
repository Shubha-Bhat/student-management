
import StudentList from "./components/StudentList";
import AddStudent from "./components/AddStudent";
import "./App.css";

function App() {
  return (
    <div className="app-container">
      <h1>Student Management System</h1>

      <div className="form-container">
        <AddStudent />
      </div>

      <div className="table-container">
        <StudentList />
      </div>
    </div>
  );
}

export default App;
