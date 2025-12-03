import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [formData, setFormData] = useState({ name: "", age: "", class: "" });
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortAsc, setSortAsc] = useState(true);

  useEffect(() => {
    const controller = new AbortController(); // hủy các tác vụ đang chạy 

    const fetchStudents = async () => {
      try {
        const res = await axios.get(API_URL, { // Gắn tín hiệu (signal) vào request axios
          signal: controller.signal 
        });
        
        // Không cần check isMounted nữa vì nếu hủy, dòng này sẽ không chạy tới
        setStudents(res.data);
        
      } catch (error) {
        // Kiểm tra xem lỗi có phải do mình chủ động hủy không
        if (axios.isCancel(error)) {
          console.log("Request đã bị hủy (người dùng chuyển trang)");
        } else {
          console.error("Lỗi fetch data", error);
        }
      }
    };

    fetchStudents();
    // Cleanup function: hủy khi component unmount
    return () => {
      controller.abort();
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Bài 2 + 3
  const handleSubmit = async (e) => { // sử dụng cách 2: Sử dụng cùng một form trên trang chính
    e.preventDefault();
    try {
      if (editingId) { // Cập nhật thông tin sinh viên
        const res = await axios.put(`${API_URL}/${editingId}`, formData);
        setStudents((prev) =>
          prev.map((s) => (s._id === editingId ? res.data : s))
        );
        setEditingId(null);
      } else { // thêm mới sinh viên
        const res = await axios.post(API_URL, formData);
        setStudents((prev) => [...prev, res.data]);
      }
      setFormData({ name: "", age: "", class: "" }); // reset form sau khi thêm
    } catch (error) {
      console.error("Lỗi submit:", error);
    }
  };

  const handleEditClick = (student) => {
    setEditingId(student._id);
    setFormData({ name: student.name, age: student.age, class: student.class });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (window.confirm("Bạn có chắc muốn xóa học sinh này?")) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        setStudents((prev) => prev.filter((s) => s._id !== id));
      } catch (error) {
        console.error("Lỗi xóa:", error);
      }
    }
  };

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedStudents = [...filteredStudents].sort((a, b) => {
    const nameA = a.name.toLowerCase();
    const nameB = b.name.toLowerCase();
    if (nameA < nameB) return sortAsc ? -1 : 1;
    if (nameA > nameB) return sortAsc ? 1 : -1;
    return 0;
  });

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1 className="header-title">
            <span className="icon">🎓</span>
            Quản Lý Học Sinh
          </h1>
          <p className="header-subtitle">
            Hệ thống quản lý học sinh đơn giản và hiệu quả
          </p>
        </div>
      </header>

      <div className="container">
        {/* Form Thêm/Sửa */}
        <div className="card">
          <h3>{editingId ? "✏️ Cập Nhật Học Sinh" : "➕ Thêm Học Sinh Mới"}</h3>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Họ và tên"
              required
              value={formData.name}
              onChange={handleChange}
            />
            <input
              type="number"
              name="age"
              placeholder="Tuổi"
              required
              min="1"
              max="100"
              value={formData.age}
              onChange={handleChange}
            />
            <input
              type="text"
              name="class"
              placeholder="Lớp"
              required
              value={formData.class}
              onChange={handleChange}
            />
            <button type="submit">
              {editingId ? "💾 Lưu Thay Đổi" : "➕ Thêm Học Sinh"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setFormData({ name: "", age: "", class: "" });
                }}
                style={{ marginLeft: "10px" }}
              >
                ❌ Hủy
              </button>
            )}
          </form>
        </div>

        {/* Thanh công cụ: Tìm kiếm & Sắp xếp */}
        <div className="toolbar">
          <input
            type="text"
            placeholder="🔍 Tìm kiếm theo tên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button onClick={() => setSortAsc(!sortAsc)}>
            {sortAsc ? "⬆️ A → Z" : "⬇️ Z → A"}
          </button>
        </div>

        {/* Danh sách hiển thị */}
        <table>
          <thead>
            <tr>
              <th>STT</th>
              <th>Họ và Tên</th>
              <th>Tuổi</th>
              <th>Lớp</th>
              <th>Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {sortedStudents.length > 0 ? (
              sortedStudents.map((student, index) => (
                <tr key={student._id}>
                  <td>{index + 1}</td>
                  <td>{student.name}</td>
                  <td>{student.age}</td>
                  <td>{student.class}</td>
                  <td>
                    <button
                      onClick={() => handleEditClick(student)}
                      className="btn-edit"
                    >
                      ✏️ Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(student._id)}
                      className="btn-delete"
                    >
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">
                  {searchTerm
                    ? "🔍 Không tìm thấy học sinh nào"
                    : "📋 Chưa có học sinh nào. Hãy thêm học sinh mới!"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
