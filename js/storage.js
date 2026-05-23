// js/storage.js
const STORAGE_KEY = "letters_db";

function getLetters() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (e) {
    console.error("LocalStorage parse error", e);
    return [];
  }
}

function saveLetters(arr) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
}

function addLetter(letter) {
  const arr = getLetters();
  // ensure id
  letter.id = letter.id || Date.now().toString();
  arr.push(letter);
  saveLetters(arr);
  return letter;
}

function updateLetter(id, patch) {
  const arr = getLetters();
  const idx = arr.findIndex(x => x.id === id);
  if (idx === -1) return false;
  arr[idx] = {...arr[idx], ...patch};
  saveLetters(arr);
  return true;
}

function deleteLetter(id) {
  let arr = getLetters();
  arr = arr.filter(x => x.id !== id);
  saveLetters(arr);
  return true;
}



