// ---------- Data ----------
const defaultSongs = [
  { title: "Chill Beat", file: "song1.mp3", fav: false },
  { title: "Study Mood", file: "song2.mp3", fav: false }
];

let songs = JSON.parse(localStorage.getItem("songs")) || defaultSongs;
let currentFile = null;
let dragIndex = null;

// ---------- HTML elements ----------
const player = document.getElementById("player");
const playlist = document.getElementById("playlist");
const nowPlaying = document.getElementById("now-playing");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const addForm = document.getElementById("add-form");
const titleInput = document.getElementById("song-title");
const fileInput = document.getElementById("song-file");
const volumeSlider = document.getElementById("volume");
const muteBtn = document.getElementById("mute");
const themeBtn = document.getElementById("theme-toggle");

function saveSongs() {
  localStorage.setItem("songs", JSON.stringify(songs));
}

// ---------- Play controls ----------
function playSong(song) {
  player.src = song.file;
  player.play();
  currentFile = song.file;
  nowPlaying.textContent = "Now playing: " + song.title;
  render();
}

function getCurrentIndex() {
  return songs.findIndex(function (s) {
    return s.file === currentFile;
  });
}

function playNext() {
  if (songs.length === 0) return;
  const i = getCurrentIndex();
  playSong(songs[(i + 1) % songs.length]);
}

function playPrevious() {
  if (songs.length === 0) return;
  const i = getCurrentIndex();
  playSong(songs[(i - 1 + songs.length) % songs.length]);
}

// ---------- Favourite, delete, add ----------
function toggleFav(song) {
  song.fav = !song.fav;
  saveSongs();
  render();
}

function deleteSong(song) {
  songs = songs.filter(function (s) {
    return s !== song;
  });
  saveSongs();
  render();
}

function addSong(e) {
  e.preventDefault();
  const title = titleInput.value.trim();
  const file = fileInput.value.trim();
  if (!title || !file) return;

  songs.push({ title: title, file: file, fav: false });
  saveSongs();
  render();
  addForm.reset();
}

// ---------- Drag and drop (order badlo) ----------
function moveSong(from, to) {
  if (from === null || from === to) return;
  const moved = songs.splice(from, 1)[0]; // gaana nikalo
  songs.splice(to, 0, moved);             // nayi jagah daalo
  saveSongs();
  render();
}

// ---------- Volume aur mute ----------
function updateVolumeUI() {
  volumeSlider.value = player.volume;
  muteBtn.textContent = player.muted || player.volume === 0 ? "🔇" : "🔊";
}

volumeSlider.addEventListener("input", function () {
  player.volume = volumeSlider.value;
  player.muted = false;
});

muteBtn.addEventListener("click", function () {
  player.muted = !player.muted;
});

// player ka apna volume badle to bhi hamara slider sync rahe
player.addEventListener("volumechange", updateVolumeUI);

// ---------- Theme (light / dark) ----------
const root = document.documentElement;
root.dataset.theme = localStorage.getItem("theme") || "dark";

function updateThemeButton() {
  themeBtn.textContent = root.dataset.theme === "dark" ? "☀ Light" : "☾ Dark";
}

themeBtn.addEventListener("click", function () {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  localStorage.setItem("theme", next);
  updateThemeButton();
});

// ---------- Render ----------
function render() {
  playlist.innerHTML = "";

  songs.forEach(function (song, index) {
    const li = document.createElement("li");
    li.draggable = true;
    if (song.file === currentFile) {
      li.classList.add("active");
    }

    const name = document.createElement("span");
    name.textContent = song.title;
    name.addEventListener("click", function () {
      playSong(song);
    });

    const heart = document.createElement("button");
    heart.textContent = song.fav ? "♥" : "♡";
    heart.addEventListener("click", function () {
      toggleFav(song);
    });

    const del = document.createElement("button");
    del.textContent = "✕";
    del.addEventListener("click", function () {
      deleteSong(song);
    });

    // drag events
    li.addEventListener("dragstart", function () {
      dragIndex = index;
      li.classList.add("dragging");
    });
    li.addEventListener("dragend", function () {
      li.classList.remove("dragging");
    });
    li.addEventListener("dragover", function (e) {
      e.preventDefault(); // drop allow karne ke liye zaroori
      li.classList.add("drag-over");
    });
    li.addEventListener("dragleave", function () {
      li.classList.remove("drag-over");
    });
    li.addEventListener("drop", function (e) {
      e.preventDefault();
      moveSong(dragIndex, index);
      dragIndex = null;
    });

    li.append(name, heart, del);
    playlist.appendChild(li);
  });
}

// ---------- Events ----------
nextBtn.addEventListener("click", playNext);
prevBtn.addEventListener("click", playPrevious);
player.addEventListener("ended", playNext);
addForm.addEventListener("submit", addSong);

updateThemeButton();
updateVolumeUI();
render();