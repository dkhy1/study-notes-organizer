console.log("script.js підключено");

const subjects = [
  "Веб-розробка",
  "Бази даних",
  "Вища математика",
  "Фізика",
  "Англійська мова",
];

const notes = [
  {
    title: "Семантичні теги HTML5",
    subject: "Веб-розробка",
    pages: 6,
    examSoon: false,
  },
  { title: "Основи CSS", subject: "Веб-розробка", pages: 9, examSoon: false },
  {
    title: "Адаптивна верстка",
    subject: "Веб-розробка",
    pages: 8,
    examSoon: false,
  },
  { title: "Запити SELECT", subject: "Бази даних", pages: 12, examSoon: true },
  {
    title: "Нормалізація таблиць",
    subject: "Бази даних",
    pages: 10,
    examSoon: true,
  },
  {
    title: "Зв'язки між таблицями",
    subject: "Бази даних",
    pages: 7,
    examSoon: true,
  },
  {
    title: "Похідна функції",
    subject: "Вища математика",
    pages: 14,
    examSoon: true,
  },
  {
    title: "Визначений інтеграл",
    subject: "Вища математика",
    pages: 16,
    examSoon: true,
  },
  {
    title: "Границя функції",
    subject: "Вища математика",
    pages: 11,
    examSoon: true,
  },
  { title: "Закони Ньютона", subject: "Фізика", pages: 10, examSoon: false },
  { title: "Електричний струм", subject: "Фізика", pages: 13, examSoon: false },
  { title: "Механічні хвилі", subject: "Фізика", pages: 8, examSoon: false },
  {
    title: "Present Perfect",
    subject: "Англійська мова",
    pages: 4,
    examSoon: false,
  },
  {
    title: "Умовні речення",
    subject: "Англійська мова",
    pages: 5,
    examSoon: false,
  },
  {
    title: "IT-лексика",
    subject: "Англійська мова",
    pages: 3,
    examSoon: false,
  },
];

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
