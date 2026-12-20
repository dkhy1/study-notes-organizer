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

const notes = [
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

  notes.forEach((note) => {
    const card = document.createElement("article");
    card.classList.add("card");
    card.dataset.subject = note.subject;

    const topic = document.createElement("h3");
    topic.textContent = note.topic;

    const subject = document.createElement("p");
    subject.textContent = note.subject;

    card.append(topic, subject);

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
