const path = require("path");
const express = require("express");
const notes = require("./notes.json");

const app = express();
const PORT = 3000;

// returns all notes, or only notes of one subject: /api/notes?subject=Фізика
app.get("/api/notes", (req, res) => {
  const subject = req.query.subject;

  if (!subject) {
    res.json(notes);
    return;
  }

  res.json(notes.filter((note) => note.subject === subject));
});

// gives html, css and js of the site, so the site and the api have one address
app.use(express.static(path.join(__dirname, "..")));

// runs when nothing above has answered
app.use((req, res) => {
  res.status(404).json({ error: "Не знайдено" });
});

app.listen(PORT, (error) => {
  if (error) {
    console.error("Сервер не запустився:", error.message);
    return;
  }
  console.log(`Сервер запущено на http://localhost:${PORT}`);
});
