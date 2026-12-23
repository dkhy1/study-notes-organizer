// vue was chosen because it needs one script and its templates look like normal html

// our own server, see server/server.js
const API_URL = "/api/notes";
const LOADED_SECTION = "Завантажені конспекти";

const DB_NAME = "NotesDB";
const DB_VERSION = 1;
const STORE_NAME = "notes";

console.log("script.js підключено");

// notes for the first visit, later all notes are read from indexeddb
const startNotes = [
  {
    id: 1,
    subject: "Веб-розробка",
    title: "Семантичні теги HTML5",
    text: "Для чого потрібні header, main, section і article.",
    date: "07.09.2026",
    pages: 6,
    examSoon: false,
    learned: false,
  },
  {
    id: 2,
    subject: "Веб-розробка",
    title: "Основи CSS",
    text: "Селектори, каскад і блокова модель.",
    date: "21.09.2026",
    pages: 9,
    examSoon: false,
    learned: false,
  },
  {
    id: 3,
    subject: "Веб-розробка",
    title: "Адаптивна верстка",
    text: "Flexbox, Grid і медіа-запити.",
    date: "05.10.2026",
    pages: 8,
    examSoon: false,
    learned: false,
  },
  {
    id: 4,
    subject: "Бази даних",
    title: "Запити SELECT",
    text: "Вибірка даних, умови WHERE і сортування.",
    date: "10.09.2026",
    pages: 12,
    examSoon: true,
    learned: false,
  },
  {
    id: 5,
    subject: "Бази даних",
    title: "Нормалізація таблиць",
    text: "Перша, друга і третя нормальні форми.",
    date: "01.10.2026",
    pages: 10,
    examSoon: true,
    learned: false,
  },
  {
    id: 6,
    subject: "Бази даних",
    title: "Зв'язки між таблицями",
    text: "Первинний і зовнішній ключі.",
    date: "22.10.2026",
    pages: 7,
    examSoon: true,
    learned: false,
  },
  {
    id: 7,
    subject: "Вища математика",
    title: "Похідна функції",
    text: "Означення похідної та правила диференціювання.",
    date: "14.10.2026",
    pages: 14,
    examSoon: true,
    learned: false,
  },
  {
    id: 8,
    subject: "Вища математика",
    title: "Визначений інтеграл",
    text: "Формула Ньютона-Лейбніца і приклади.",
    date: "18.11.2026",
    pages: 16,
    examSoon: true,
    learned: false,
  },
  {
    id: 9,
    subject: "Вища математика",
    title: "Границя функції",
    text: "Означення границі та основні властивості.",
    date: "16.09.2026",
    pages: 11,
    examSoon: true,
    learned: false,
  },
  {
    id: 10,
    subject: "Фізика",
    title: "Закони Ньютона",
    text: "Три закони руху і приклади задач.",
    date: "11.09.2026",
    pages: 10,
    examSoon: false,
    learned: false,
  },
  {
    id: 11,
    subject: "Фізика",
    title: "Електричний струм",
    text: "Сила струму, напруга та закон Ома.",
    date: "09.10.2026",
    pages: 13,
    examSoon: false,
    learned: false,
  },
  {
    id: 12,
    subject: "Фізика",
    title: "Механічні хвилі",
    text: "Довжина, частота і швидкість хвилі.",
    date: "13.11.2026",
    pages: 8,
    examSoon: false,
    learned: false,
  },
  {
    id: 13,
    subject: "Англійська мова",
    title: "Present Perfect",
    text: "Утворення часу і типові помилки.",
    date: "15.09.2026",
    pages: 4,
    examSoon: false,
    learned: false,
  },
  {
    id: 14,
    subject: "Англійська мова",
    title: "Умовні речення",
    text: "Чотири типи conditionals з прикладами.",
    date: "20.10.2026",
    pages: 5,
    examSoon: false,
    learned: false,
  },
  {
    id: 15,
    subject: "Англійська мова",
    title: "IT-лексика",
    text: "Слова для читання документації.",
    date: "24.11.2026",
    pages: 3,
    examSoon: false,
    learned: false,
  },
];

// saves a copy of all notes as a string, localstorage keeps only strings
// the main store is indexeddb, so a full localstorage must not stop saving
function saveToLocalStorage(items) {
  try {
    localStorage.setItem("notes", JSON.stringify(items));
  } catch (error) {
    console.error("Копію в localStorage не збережено:", error);
  }
}

// reads the copy, returns an empty list if it is missing, broken or not a list
function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem("notes");
    const items = raw ? JSON.parse(raw) : [];
    return Array.isArray(items) ? items : [];
  } catch (error) {
    console.error("Пошкоджені дані в localStorage:", error);
    return [];
  }
}

// opens the database, the store is created only on the first run
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// adds a note to the store
async function addItem(item) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    // a full disk stops the transaction with abort, not with error
    tx.onabort = () => reject(tx.error);
    // closes the connection after the transaction ends
    db.close();
  });
}

// put replaces the note with the same id, so adding and updating work the same
async function updateItem(item) {
  await addItem(item);
}

// reads all notes from the store
async function getAllItems() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly");
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    db.close();
  });
}

// deletes one note by id
async function deleteItem(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    // a full disk stops the transaction with abort, not with error
    tx.onabort = () => reject(tx.error);
    // closes the connection after the transaction ends
    db.close();
  });
}

// moves notes from localstorage to indexeddb, works only once
async function migrateNotes() {
  if (localStorage.getItem("migrated") === "true") {
    return;
  }

  const items = await getAllItems();
  if (items.length === 0) {
    const savedNotes = loadFromLocalStorage();
    const firstNotes = savedNotes.length > 0 ? savedNotes : startNotes;

    for (const note of firstNotes) {
      await addItem(note);
    }
  }

  localStorage.setItem("migrated", "true");
}

// card of one note, gets data from props and tells the parent about clicks
const NoteSummary = {
  props: [
    "id",
    "subject",
    "title",
    "text",
    "date",
    "pages",
    "examSoon",
    "learned",
    "canEdit",
  ],
  emits: ["toggleLearned", "toggleExam", "editNote", "deleteNote"],
  template: `
    <article class="card" :class="{ 'exam-soon': examSoon, learned: learned }" :data-subject="subject">
      <h3><a :href="'#/notes/' + id" data-link>{{ title }}</a></h3>
      <p>{{ subject }}</p>
      <p v-if="text" class="note-text">{{ text }}</p>
      <p v-if="pages > 0">Сторінок: {{ pages }}</p>
      <p>Дата: {{ date }}</p>
      <label>
        <input type="checkbox" :checked="examSoon" @change="$emit('toggleExam', id)" />
        Скоро іспит
      </label>
      <div class="card-buttons">
        <button type="button" class="learned-button" @click="$emit('toggleLearned', id)">
          {{ learned ? "✓ Вивчено" : "Позначити вивченим" }}
        </button>
        <button v-if="canEdit" type="button" @click="$emit('editNote', id)">Редагувати</button>
        <button v-if="canEdit" type="button" @click="$emit('deleteNote', id)">Видалити</button>
      </div>
    </article>
  `,
};

// last change of the store, the next one waits for it
let lastChange = Promise.resolve();

// renderNotes from practical 7 was removed, the NoteSummary component draws the cards now
const app = Vue.createApp({
  components: { NoteSummary },

  data() {
    return {
      isLoading: false,
      errorText: "",
      storageError: "",
      // page is empty until the notes are read from the store
      page: "",
      noteId: null,
      subjectId: "",
      sections: [
        { id: "web", name: "Веб-розробка" },
        { id: "databases", name: "Бази даних" },
        { id: "math", name: "Вища математика" },
        { id: "physics", name: "Фізика" },
        { id: "english", name: "Англійська мова" },
        { id: "loaded", name: LOADED_SECTION },
      ],
      notes: [],
    };
  },

  computed: {
    // one section on the subject page, all of them on the main page
    visibleSections() {
      if (this.subjectId === "") {
        return this.sections;
      }
      return this.sections.filter((section) => section.id === this.subjectId);
    },

    // note for the page with details
    currentNote() {
      return this.notes.find((note) => note.id === this.noteId);
    },

    currentSection() {
      return this.sections.find(
        (section) => section.name === this.sectionName(this.currentNote),
      );
    },
  },

  methods: {
    // filters the array that came from getAllItems
    notesBySubject(subject) {
      return this.notes.filter((note) => this.sectionName(note) === subject);
    },

    // notes from the server keep their subject but are shown in their own section
    sectionName(note) {
      return note.fromServer ? LOADED_SECTION : note.subject;
    },

    // counts learned notes of the subject, the width of the bar depends on it
    subjectProgress(subject) {
      const subjectNotes = this.notesBySubject(subject);
      const total = subjectNotes.length;
      const learned = subjectNotes.filter((note) => note.learned).length;

      // a subject without notes has 0 percent, because 0 / 0 gives NaN
      const percent = total === 0 ? 0 : Math.round((learned / total) * 100);

      const text = `Вивчено тем: ${learned} з ${total} (${percent}%)`;

      return { percent, text };
    },

    // reads notes from indexeddb and shows them, also updates the copy
    async showNotes() {
      this.notes = await getAllItems();
      saveToLocalStorage(this.notes);
      this.storageError = "";
    },

    // first load of the page
    async loadSavedNotes() {
      try {
        await migrateNotes();
        await this.showNotes();
      } catch (error) {
        const savedNotes = loadFromLocalStorage();
        this.notes = savedNotes.length > 0 ? savedNotes : startNotes;
        this.showStorageError(error);
      }
    },

    showStorageError(error) {
      this.storageError =
        "Сховище браузера недоступне, зміни не збережуться. Спробуйте відкрити сайт у звичайному вікні";
      console.error(error);
    },

    // runs changes one by one, so two quick clicks do not overwrite each other
    changeStore(change) {
      lastChange = lastChange.then(async () => {
        try {
          await change();
          await this.showNotes();
          return true;
        } catch (error) {
          this.showStorageError(error);
          return false;
        }
      });
      return lastChange;
    },

    addNote(note) {
      return this.changeStore(() => addItem(note));
    },

    // makes a copy of the note with new values and saves it with the same id
    updateNote(id, changes) {
      return this.changeStore(() => {
        const note = this.notes.find((note) => note.id === id);
        return updateItem({ ...note, ...changes });
      });
    },

    // changes true to false and back, reads the note when its turn comes
    toggleMark(id, mark) {
      return this.changeStore(() => {
        const note = this.notes.find((note) => note.id === id);
        return updateItem({ ...note, [mark]: !note[mark] });
      });
    },

    // turns the learned mark on and off
    toggleLearned(id) {
      this.toggleMark(id, "learned");
    },

    // turns the exam mark on and off
    toggleExam(id) {
      this.toggleMark(id, "examSoon");
    },

    // the subject list changes the address, so back and forward work for it too
    openSubject(subjectId) {
      navigate(subjectId === "" ? "/" : `/subject/${subjectId}`);
    },

    // opens the main page and puts the note into the form
    async editNote(id) {
      navigate("/");
      await this.$nextTick();
      startEditing(this.notes.find((note) => note.id === id));
    },

    async deleteNote(id) {
      if (!confirm("Видалити цей конспект?")) {
        return;
      }

      const isDeleted = await this.changeStore(() => deleteItem(id));
      if (isDeleted && editingId === id) {
        stopEditing();
      }
      if (isDeleted && this.page === "note") {
        navigate("/");
      }
    },

    // loads notes from the local server
    async loadNotes() {
      this.isLoading = true;
      this.errorText = "";

      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error(`Сервер відповів кодом ${response.status}`);
        }

        const data = await response.json();
        console.log(data);

        if (!Array.isArray(data)) {
          throw new Error("Сервер повернув не список");
        }

        await this.changeStore(async () => {
          // server ids get a prefix so they do not match ids of own notes
          const loadedNotes = data.map((serverNote) => {
            const id = `server-${serverNote.id}`;
            const savedNote = this.notes.find((note) => note.id === id);

            // marks are kept only in the browser, the server does not know them
            return {
              ...serverNote,
              id: id,
              examSoon: savedNote ? savedNote.examSoon : false,
              learned: savedNote ? savedNote.learned : false,
              fromServer: true,
            };
          });

          // notes that the server does not have any more
          const loadedIds = loadedNotes.map((note) => note.id);
          const oldNotes = this.notesBySubject(LOADED_SECTION).filter(
            (note) => !loadedIds.includes(note.id),
          );

          for (const note of oldNotes) {
            await deleteItem(note.id);
          }
          for (const note of loadedNotes) {
            await addItem(note);
          }
        });
      } catch (error) {
        this.errorText = "Конспекти тимчасово недоступні";
        console.error(error);
      } finally {
        this.isLoading = false;
      }
    },
  },

  // runs once when the app appears on the page
  async mounted() {
    await this.loadSavedNotes();
    printSummary();

    window.addEventListener("hashchange", render);
    render();

    // the opened note may be one of the notes that were just loaded
    await this.loadNotes();
    render();
  },
}).mount("#app");

// table of routes, :id and :subject are parameters from the address
const routes = [
  { path: "/", view: showHome },
  { path: "/notes/:id", view: showNote },
  { path: "/subject/:subject", view: showSubject },
];

// compares the address with every route part by part, returns null if nothing fits
function matchRoute(path) {
  const pathParts = path.split("/").filter(Boolean);

  for (const route of routes) {
    const routeParts = route.path.split("/").filter(Boolean);
    if (routeParts.length !== pathParts.length) {
      continue;
    }

    const params = {};
    const isMatch = routeParts.every((part, i) => {
      if (part.startsWith(":")) {
        params[part.slice(1)] = pathParts[i];
        return true;
      }
      return part === pathParts[i];
    });

    if (isMatch) {
      return { view: route.view, params };
    }
  }

  return null;
}

// view functions only choose the page, vue clears the container and draws it
function showHome() {
  app.subjectId = "";
  app.page = "home";
}

function showNote(params) {
  // id from the address is a string, so ids are compared as strings
  const note = app.notes.find((note) => String(note.id) === params.id);

  if (!note) {
    showNotFound();
    return;
  }

  app.noteId = note.id;
  app.page = "note";
}

function showSubject(params) {
  const section = app.sections.find((section) => section.id === params.subject);

  if (!section) {
    showNotFound();
    return;
  }

  app.subjectId = section.id;
  app.page = "subject";
}

function showNotFound() {
  app.page = "not-found";
}

let currentPath = null;

// shows the page for the current address
function render() {
  const path = location.hash.slice(1) || "/";
  const match = matchRoute(path);

  if (match) {
    match.view(match.params);
  } else {
    showNotFound();
  }

  // marks the opened page in the menu
  for (const link of document.querySelectorAll("nav a")) {
    link.classList.toggle("active", link.getAttribute("href") === `#${path}`);
  }

  if (path !== currentPath) {
    currentPath = path;
    window.scrollTo(0, 0);
  }
}

// changes the address without reloading and shows the page
function navigate(path) {
  location.hash = path;
  render();
}

// one handler for all inner links, ctrl and click still opens a new tab
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-link]");
  if (!link || event.ctrlKey || event.metaKey) {
    return;
  }

  event.preventDefault();
  navigate(link.getAttribute("href").slice(1));
});

const form = document.querySelector("#note-form");
const subjectSelect = document.querySelector("#note-subject");
const titleInput = document.querySelector("#note-title");
const pagesInput = document.querySelector("#note-pages");
const textInput = document.querySelector("#note-text");
const formTitle = document.querySelector("#form-title");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-button");

// id of the note that is being edited, null when a new note is added
let editingId = null;

const subjects = [
  "Веб-розробка",
  "Бази даних",
  "Вища математика",
  "Фізика",
  "Англійська мова",
];

const daysLeft = 7;

// counts own notes of one subject, notes from the server are skipped
function countNotes(subject) {
  let count = 0;
  for (let i = 0; i < app.notes.length; i++) {
    if (app.notes[i].subject === subject && !app.notes[i].fromServer) {
      count++;
    }
  }
  return count;
}

// sums pages of one subject
function countPages(subject) {
  let sum = 0;
  for (const note of app.notes) {
    if (note.subject === subject && !note.fromServer) {
      sum += note.pages;
    }
  }
  return sum;
}

// checks if the subject has an exam soon
function hasExamSoon(subject) {
  for (const note of app.notes) {
    if (note.subject === subject && !note.fromServer && note.examSoon) {
      return true;
    }
  }
  return false;
}

// returns how many pages to read per day
const pagesPerDay = (pages, daysLeft) => Math.ceil(pages / daysLeft);

// prints info about every subject
function printSummary() {
  console.log(`Усього конспектів: ${app.notes.length}`);

  for (const subject of subjects) {
    const pages = countPages(subject);
    console.log(
      `${subject}: конспектів ${countNotes(subject)}, сторінок ${pages}`,
    );

    if (hasExamSoon(subject)) {
      console.log(
        `  Скоро іспит! Днів: ${daysLeft}, читати сторінок на день: ${pagesPerDay(pages, daysLeft)}`,
      );
    } else {
      console.log("  Іспит ще не скоро");
    }
  }
}

// fills the form with the note that will be edited
function startEditing(note) {
  editingId = note.id;
  subjectSelect.value = note.subject;
  titleInput.value = note.title;
  pagesInput.value = note.pages;
  textInput.value = note.text;
  titleInput.setCustomValidity("");

  formTitle.textContent = "Редагування конспекту";
  submitButton.textContent = "Зберегти";
  cancelButton.hidden = false;
  form.scrollIntoView({ block: "center" });
  titleInput.focus({ preventScroll: true });
}

// clears the form and returns it to adding
function stopEditing() {
  editingId = null;
  form.reset();
  titleInput.setCustomValidity("");

  formTitle.textContent = "Новий конспект";
  submitButton.textContent = "Додати";
  cancelButton.hidden = true;
}

cancelButton.addEventListener("click", stopEditing);

// adds a new note or saves the edited one without reloading the page
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = {
    subject: subjectSelect.value,
    title: titleInput.value.trim(),
    text: textInput.value.trim(),
    pages: Number(pagesInput.value),
  };
  let isSaved;

  // two quick clicks must not add the note twice
  submitButton.disabled = true;

  if (editingId === null) {
    isSaved = await app.addNote({
      id: Date.now(),
      ...formData,
      date: new Date().toLocaleDateString("uk-UA"),
      examSoon: false,
      learned: false,
    });
  } else {
    isSaved = await app.updateNote(editingId, formData);
  }

  submitButton.disabled = false;

  if (isSaved) {
    stopEditing();
  }
});

// checks the title length while typing, spaces at the ends do not count
titleInput.addEventListener("input", () => {
  const title = titleInput.value;

  if (title !== "" && title.trim().length < 3) {
    titleInput.setCustomValidity("Тема має містити щонайменше 3 символи");
  } else {
    titleInput.setCustomValidity("");
  }
});
