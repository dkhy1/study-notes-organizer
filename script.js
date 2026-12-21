const API_URL = "https://jsonplaceholder.typicode.com/posts?userId=2";

console.log("script.js підключено");

// removes the static card from the html
const placeholder = document.querySelector(".card");
placeholder.remove();

const subjects = [
  "Веб-розробка",
  "Бази даних",
  "Вища математика",
  "Фізика",
  "Англійська мова",
];

let notes = [
  {
    topic: "Семантичні теги HTML5",
    subject: "Веб-розробка",
    pages: 6,
    examSoon: false,
  },
  { topic: "Основи CSS", subject: "Веб-розробка", pages: 9, examSoon: false },
  {
    topic: "Адаптивна верстка",
    subject: "Веб-розробка",
    pages: 8,
    examSoon: false,
  },
  { topic: "Запити SELECT", subject: "Бази даних", pages: 12, examSoon: true },
  {
    topic: "Нормалізація таблиць",
    subject: "Бази даних",
    pages: 10,
    examSoon: true,
  },
  {
    topic: "Зв'язки між таблицями",
    subject: "Бази даних",
    pages: 7,
    examSoon: true,
  },
  {
    topic: "Похідна функції",
    subject: "Вища математика",
    pages: 14,
    examSoon: true,
  },
  {
    topic: "Визначений інтеграл",
    subject: "Вища математика",
    pages: 16,
    examSoon: true,
  },
  {
    topic: "Границя функції",
    subject: "Вища математика",
    pages: 11,
    examSoon: true,
  },
  { topic: "Закони Ньютона", subject: "Фізика", pages: 10, examSoon: false },
  { topic: "Електричний струм", subject: "Фізика", pages: 13, examSoon: false },
  { topic: "Механічні хвилі", subject: "Фізика", pages: 8, examSoon: false },
  {
    topic: "Present Perfect",
    subject: "Англійська мова",
    pages: 4,
    examSoon: false,
  },
  {
    topic: "Умовні речення",
    subject: "Англійська мова",
    pages: 5,
    examSoon: false,
  },
  {
    topic: "IT-лексика",
    subject: "Англійська мова",
    pages: 3,
    examSoon: false,
  },
];

const listContainer = document.querySelector("#notes-list");
const notesCount = document.querySelector("#notes-count");
const form = document.querySelector("#note-form");
const subjectSelect = document.querySelector("#note-subject");
const topicInput = document.querySelector("#note-topic");
const pagesInput = document.querySelector("#note-pages");
const refreshButton = document.querySelector("#refresh-button");
const loadingText = document.querySelector("#loading-text");
const errorText = document.querySelector("#error-text");

const daysLeft = 7;

// counts notes of one subject
function countNotes(subject) {
  let count = 0;
  for (let i = 0; i < notes.length; i++) {
    if (notes[i].subject === subject) {
      count++;
    }
  }
  return count;
}

// sums pages of one subject
function countPages(subject) {
  let sum = 0;
  for (const note of notes) {
    if (note.subject === subject) {
      sum += note.pages;
    }
  }
  return sum;
}

// checks if the subject has an exam soon
function hasExamSoon(subject) {
  for (const note of notes) {
    if (note.subject === subject && note.examSoon === true) {
      return true;
    }
  }
  return false;
}

// returns how many pages to read per day
const pagesPerDay = (pages, daysLeft) => Math.ceil(pages / daysLeft);

// prints info about every subject
function printSummary() {
  console.log(`Усього конспектів: ${notes.length}`);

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

printSummary();

// creates a card for every note and adds it to the section of its subject
function renderNotes(notes) {
  const subjectLists = listContainer.querySelectorAll(".cards");
  subjectLists.forEach((list) => {
    list.innerHTML = "";
  });

  notes.forEach((note, index) => {
    const card = document.createElement("article");
    card.classList.add("card");
    card.dataset.subject = note.subject;
    card.dataset.index = index;

    const topic = document.createElement("h3");
    topic.textContent = note.topic;

    const subject = document.createElement("p");
    subject.textContent = note.subject;

    const examCheckbox = document.createElement("input");
    examCheckbox.type = "checkbox";
    examCheckbox.checked = note.examSoon;

    const examLabel = document.createElement("label");
    examLabel.append(examCheckbox, "Скоро іспит");

    card.append(topic, subject);

    // only loaded notes have text
    if (note.text) {
      const text = document.createElement("p");
      text.textContent = note.text;
      card.append(text);
    }

    card.append(examLabel);

    if (note.examSoon) {
      card.classList.add("exam-soon");
    }

    const subjectList = listContainer.querySelector(
      `.cards[data-subject="${note.subject}"]`,
    );
    subjectList.append(card);
  });

  notesCount.textContent = `Усього конспектів: ${notes.length}`;
}

renderNotes(notes);

// adds a new note from the form without reloading the page
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const newNote = {
    topic: topicInput.value.trim(),
    subject: subjectSelect.value,
    pages: Number(pagesInput.value),
    examSoon: false,
  };

  notes.push(newNote);
  renderNotes(notes);
  form.reset();
});

// checks the topic length while typing, spaces at the ends do not count
topicInput.addEventListener("input", () => {
  const topic = topicInput.value;

  if (topic !== "" && topic.trim().length < 3) {
    topicInput.setCustomValidity("Тема має містити щонайменше 3 символи");
  } else {
    topicInput.setCustomValidity("");
  }
});

// turns the exam mark on and off, one handler for all cards
listContainer.addEventListener("change", (event) => {
  const card = event.target.closest(".card");
  const note = notes[card.dataset.index];

  note.examSoon = event.target.checked;
  card.classList.toggle("exam-soon", note.examSoon);
});

// shows or hides the loading text and blocks the button
function showLoading(isLoading) {
  loadingText.hidden = !isLoading;
  refreshButton.disabled = isLoading;
}

// shows the error message, an empty text hides it
function showError(message) {
  errorText.textContent = message;
  errorText.hidden = message === "";
}

// loads notes from the jsonplaceholder api, https://jsonplaceholder.typicode.com
async function loadNotes() {
  showLoading(true);
  showError("");

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`Сервер відповів кодом ${response.status}`);
    }

    const data = await response.json();
    console.log(data);

    // makes the same objects as in the notes array, the api has no pages
    const loadedNotes = data.map((post) => ({
      topic: post.title,
      subject: "Завантажені конспекти",
      pages: 0,
      examSoon: false,
      text: post.body,
    }));

    // old loaded notes are replaced so they do not repeat
    const ownNotes = notes.filter(
      (note) => note.subject !== "Завантажені конспекти",
    );
    notes = [...ownNotes, ...loadedNotes];
    renderNotes(notes);
  } catch (error) {
    showError("Конспекти тимчасово недоступні");
    console.error(error);
  } finally {
    showLoading(false);
  }
}

// loads notes again without reloading the page
refreshButton.addEventListener("click", loadNotes);

loadNotes();
