const sections = Array.from(document.querySelectorAll(".section"));
const navLinks = Array.from(document.querySelectorAll('.main-nav a[href^="#"]'));
const anchorLinks = Array.from(document.querySelectorAll('a[href^="#"]'));
const scrollButtons = Array.from(document.querySelectorAll("[data-scroll]"));

const bonusCards = document.querySelectorAll(".bonus-card");
const trackButtons = document.querySelectorAll(".track-list button");
const playerTitle = document.querySelector(".player-screen h3");

/* Порядок экранов как в игре */
const screenOrder = [
  "#start",
  "#level-select",
  "#main-quest",
  "#consoles",
  "#mascottes",
  "#suzuki",
  "#visions",
  "#sound-room",
  "#bonus-stages",
  ".transformation-section",
  "#end-screen"
];

let currentScreenIndex = 0;

function getScreenBySelector(selector) {
  return document.querySelector(selector);
}

function setActiveNav(selector) {
  navLinks.forEach((link) => {
    const href = link.getAttribute("href");

    if (href === selector) {
      link.classList.add("is-active");
    } else {
      link.classList.remove("is-active");
    }
  });
}

function showScreen(selector) {
  const target = getScreenBySelector(selector);

  if (!target) return;

  sections.forEach((section) => {
    section.classList.remove("active-screen");
  });

  target.classList.add("active-screen");

  const index = screenOrder.findIndex((item) => {
    return getScreenBySelector(item) === target;
  });

  if (index !== -1) {
    currentScreenIndex = index;
  }

  const hashSelector = target.id ? `#${target.id}` : selector;
  setActiveNav(hashSelector);

  /* Обновляем адрес без реального scroll */
  if (target.id) {
    history.replaceState(null, "", `#${target.id}`);
  }

  /* Перезапуск reveal-анимации внутри нового экрана */
  const reveals = target.querySelectorAll(".reveal");

  reveals.forEach((element) => {
    element.classList.remove("is-visible");
  });

  requestAnimationFrame(() => {
    reveals.forEach((element, index) => {
      setTimeout(() => {
        element.classList.add("is-visible");
      }, index * 90);
    });
  });
}

function goNextScreen() {
  const nextIndex = (currentScreenIndex + 1) % screenOrder.length;
  showScreen(screenOrder[nextIndex]);
}

function goPreviousScreen() {
  const previousIndex =
    (currentScreenIndex - 1 + screenOrder.length) % screenOrder.length;

  showScreen(screenOrder[previousIndex]);
}

/* Все ссылки # теперь не скроллят, а открывают экран */
anchorLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const selector = link.getAttribute("href");

    if (!selector || selector === "#") return;

    const target = document.querySelector(selector);

    if (!target) return;

    event.preventDefault();
    showScreen(selector);
  });
});

/* Старые кнопки data-scroll тоже превращаем в переходы экранов */
scrollButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selector = button.getAttribute("data-scroll");

    if (!selector) return;

    showScreen(selector);
  });
});

/* Bonus cards — оставляем твою старую интерактивность */
bonusCards.forEach((card) => {
  card.addEventListener("click", () => {
    bonusCards.forEach((item) => {
      if (item !== card) {
        item.classList.remove("selected");
      }
    });

    card.classList.toggle("selected");
  });
});

/* Sound room — оставляем твою старую интерактивность */
trackButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!playerTitle) return;

    const cleanTitle = button.textContent
      .replace("01 ·", "")
      .replace("02 ·", "")
      .replace("03 ·", "")
      .trim()
      .toUpperCase();

    playerTitle.textContent = cleanTitle;

    trackButtons.forEach((item) => {
      item.classList.remove("active-track");
    });

    button.classList.add("active-track");
  });
});

/* Управление с клавиатуры как в игре */
document.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    if (document.querySelector("#start.active-screen")) {
      showScreen("#level-select");
    }
  }

  if (event.key === "ArrowRight") {
    goNextScreen();
  }

  if (event.key === "ArrowLeft") {
    goPreviousScreen();
  }

  if (event.key === "Escape") {
    showScreen("#level-select");
  }
});

/* Запуск сайта */
const initialHash = window.location.hash;

if (initialHash && document.querySelector(initialHash)) {
  showScreen(initialHash);
} else {
  showScreen("#start");
}