// vue was chosen because it needs one script and its templates look like normal html

const API_URL = "https://jsonplaceholder.typicode.com/posts?userId=2";

console.log("script.js підключено");

// card of one note, gets data from props and tells the parent about clicks
const NoteSummary = {
  props: ["id", "subject", "topic", "pages", "text", "examSoon", "learned"],
  emits: ["toggleLearned", "toggleExam"],
  template: `
    <article class="card" :class="{ 'exam-soon': examSoon, learned: learned }" :data-subject="subject">
      <h3>{{ topic }}</h3>
      <p>{{ subject }}</p>
      <p v-if="pages > 0">Сторінок: {{ pages }}</p>
      <p v-if="text">{{ text }}</p>
      <label>
        <input type="checkbox" :checked="examSoon" @change="$emit('toggleExam', id)" />
        Скоро іспит
      </label>
      <button type="button" @click="$emit('toggleLearned', id)">
        {{ learned ? "✓ Вивчено" : "Позначити вивченим" }}
      </button>
    </article>
  `,
};

// renderNotes from practical 7 was removed, the NoteSummary component draws the cards now
const app = Vue.createApp({
  components: { NoteSummary },

  data() {
    return {
      isLoading: false,
      errorText: "",
      sections: [
        { id: "web", name: "Веб-розробка" },
        { id: "databases", name: "Бази даних" },
        { id: "math", name: "Вища математика" },
        { id: "physics", name: "Фізика" },
        { id: "english", name: "Англійська мова" },
        { id: "loaded", name: "Завантажені конспекти" },
      ],
      notes: [
        {
          id: 1,
          topic: "Семантичні теги HTML5",
          subject: "Веб-розробка",
          pages: 6,
          examSoon: false,
          learned: false,
        },
        {
          id: 2,
          topic: "Основи CSS",
          subject: "Веб-розробка",
          pages: 9,
          examSoon: false,
          learned: false,
        },
        {
          id: 3,
          topic: "Адаптивна верстка",
          subject: "Веб-розробка",
          pages: 8,
          examSoon: false,
          learned: false,
        },
        {
          id: 4,
          topic: "Запити SELECT",
          subject: "Бази даних",
          pages: 12,
          examSoon: true,
          learned: false,
        },
        {
          id: 5,
          topic: "Нормалізація таблиць",
          subject: "Бази даних",
          pages: 10,
          examSoon: true,
          learned: false,
        },
        {
          id: 6,
          topic: "Зв'язки між таблицями",
          subject: "Бази даних",
          pages: 7,
          examSoon: true,
          learned: false,
        },
        {
          id: 7,
          topic: "Похідна функції",
          subject: "Вища математика",
          pages: 14,
          examSoon: true,
          learned: false,
        },
        {
          id: 8,
          topic: "Визначений інтеграл",
          subject: "Вища математика",
          pages: 16,
          examSoon: true,
          learned: false,
        },
        {
          id: 9,
          topic: "Границя функції",
          subject: "Вища математика",
          pages: 11,
          examSoon: true,
          learned: false,
        },
        {
          id: 10,
          topic: "Закони Ньютона",
          subject: "Фізика",
          pages: 10,
          examSoon: false,
          learned: false,
        },
        {
          id: 11,
          topic: "Електричний струм",
          subject: "Фізика",
          pages: 13,
          examSoon: false,
          learned: false,
        },
        {
          id: 12,
          topic: "Механічні хвилі",
          subject: "Фізика",
          pages: 8,
          examSoon: false,
          learned: false,
        },
        {
          id: 13,
          topic: "Present Perfect",
          subject: "Англійська мова",
          pages: 4,
          examSoon: false,
          learned: false,
        },
        {
          id: 14,
          topic: "Умовні речення",
          subject: "Англійська мова",
          pages: 5,
          examSoon: false,
          learned: false,
        },
        {
          id: 15,
          topic: "IT-лексика",
          subject: "Англійська мова",
          pages: 3,
          examSoon: false,
          learned: false,
        },
      ],
    };
  },

  methods: {
    notesBySubject(subject) {
      return this.notes.filter((note) => note.subject === subject);
    },

    // turns the learned mark on and off, vue updates the page itself
    toggleLearned(id) {
      const note = this.notes.find((note) => note.id === id);
      note.learned = !note.learned;
    },

    // turns the exam mark on and off
    toggleExam(id) {
      const note = this.notes.find((note) => note.id === id);
      note.examSoon = !note.examSoon;
    },

    // loads notes from the jsonplaceholder api, https://jsonplaceholder.typicode.com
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

        // makes the same objects as in the notes array, the api has no pages
        const loadedNotes = data.map((post) => ({
          id: `api-${post.id}`,
          topic: post.title,
          subject: "Завантажені конспекти",
          pages: 0,
          examSoon: false,
          learned: false,
          text: post.body,
        }));

        // old loaded notes are replaced so they do not repeat
        const ownNotes = this.notes.filter(
          (note) => note.subject !== "Завантажені конспекти",
        );
        this.notes = [...ownNotes, ...loadedNotes];
      } catch (error) {
        this.errorText = "Конспекти тимчасово недоступні";
        console.error(error);
      } finally {
        this.isLoading = false;
      }
    },
  },

  // runs once when the app appears on the page
  mounted() {
    this.loadNotes();
  },
}).mount("#app");

const form = document.querySelector("#note-form");
const subjectSelect = document.querySelector("#note-subject");
const topicInput = document.querySelector("#note-topic");
const pagesInput = document.querySelector("#note-pages");

const subjects = [
  "Веб-розробка",
  "Бази даних",
  "Вища математика",
  "Фізика",
  "Англійська мова",
];

const daysLeft = 7;

// counts notes of one subject
function countNotes(subject) {
  let count = 0;
  for (let i = 0; i < app.notes.length; i++) {
    if (app.notes[i].subject === subject) {
      count++;
    }
  }
  return count;
}

// sums pages of one subject
function countPages(subject) {
  let sum = 0;
  for (const note of app.notes) {
    if (note.subject === subject) {
      sum += note.pages;
    }
  }
  return sum;
}

// checks if the subject has an exam soon
function hasExamSoon(subject) {
  for (const note of app.notes) {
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

printSummary();

// adds a new note from the form without reloading the page
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const newNote = {
    id: Date.now(),
    topic: topicInput.value.trim(),
    subject: subjectSelect.value,
    pages: Number(pagesInput.value),
    examSoon: false,
    learned: false,
  };

  app.notes.push(newNote);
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
