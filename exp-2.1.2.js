const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

app.use(express.urlencoded({ extended: true }));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

mongoose.connect("mongodb://127.0.0.1:27017/studentdb")
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.log(err));

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  roll: { type: Number, required: true }
}, { timestamps: true });

const Student = mongoose.model("Student", studentSchema);

app.get("/", async (req, res) => {
  const students = await Student.find();

  let html = `
  <html>
  <head>
    <title>Student Management</title>
    <style>
      body { font-family: Arial; background:#f5f5f5; padding:30px; }
      h1 { font-size:40px; }
      .btn { padding:10px 15px; border:none; border-radius:5px; cursor:pointer; }
      .btn-primary { background:#007bff; color:white; }
      .card { background:white; padding:20px; margin-top:20px; border-radius:8px; box-shadow:0 0 5px #ccc; }
      .actions { margin-top:10px; }
      .edit { color:blue; margin-right:10px; }
      .delete { background:red; color:white; padding:5px 10px; border-radius:5px; text-decoration:none; }
      input { padding:8px; margin-right:10px; }
    </style>
  </head>
  <body>

  <h1>Student Management System</h1>

  <form action="/add" method="POST">
    <input type="text" name="name" placeholder="Name" required>
    <input type="number" name="roll" placeholder="Roll" required>
    <button class="btn btn-primary">New Student</button>
  </form>
  `;

  students.forEach(s => {
    html += `
    <div class="card">
      <h2>${s.name}</h2>
      <p>Roll: ${s.roll}</p>
      <hr>
      <div class="actions">
        <a href="/edit/${s._id}" class="edit">Edit</a>
        <a href="/delete/${s._id}" class="delete">Delete</a>
      </div>
    </div>
    `;
  });

  html += `</body></html>`;
  res.send(html);
});

// CREATE
app.post("/add", async (req, res) => {
  await Student.create(req.body);
  res.redirect("/");
});

// DELETE
app.get("/delete/:id", async (req, res) => {
  await Student.findByIdAndDelete(req.params.id);
  res.redirect("/");
});

// EDIT FORM
app.get("/edit/:id", async (req, res) => {
  const student = await Student.findById(req.params.id);

  res.send(`
    <h2>Edit Student</h2>
    <form action="/update/${student._id}" method="POST">
      <input type="text" name="name" value="${student.name}" required>
      <input type="number" name="roll" value="${student.roll}" required>
      <button>Update</button>
    </form>
  `);
});

// UPDATE
app.post("/update/:id", async (req, res) => {
  await Student.findByIdAndUpdate(req.params.id, req.body);
  res.redirect("/");
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});