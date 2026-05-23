// js/app.js
// helper util
function formatDate(d) {
  if (!d) return "";
  const dt = new Date(d);
  if (isNaN(dt)) return d;
  const y = dt.getFullYear(), m = String(dt.getMonth()+1).padStart(2,'0'), day = String(dt.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
}
function escapeHtml(s){ return String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'); }

// DOM elements
const form = document.getElementById('letterForm');
const tableBody = document.getElementById('letterTableBody');
const emptyState = document.getElementById('emptyState');
const searchBox = document.getElementById('searchBox');
const clearSearchBtn = document.getElementById('clearSearch');
const editModalEl = document.getElementById('editModal');
const editModal = new bootstrap.Modal(editModalEl);

// load & render letters
function loadAndRender() {
  let letters = getLetters();
  // sort by due date (closest first)
  letters.sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
  renderTable(letters);
  toggleEmptyState(letters.length === 0);
}

function toggleEmptyState(show) {
  emptyState.style.display = show ? 'block' : 'none';
}

function renderTable(letters) {
  tableBody.innerHTML = '';
  for (const l of letters) {
      let days = 0
      const today = new Date();
      today.setHours(0,0,0,0); // avoid timezone issues
      
      const due = new Date(l.dueDate);
      due.setHours(0,0,0,0);
      days = (Math.ceil((due - today) / (1000 * 60 * 60 * 24)));
    
    const tr = document.createElement('tr');
    
    tr.innerHTML = `
      <td>${escapeHtml(l.recipient)}</td>
      <td>${escapeHtml(l.subject)}</td>
      <td>${escapeHtml(l.ref || '')}</td>
      <td>${formatDate(l.dateIssued)}</td>
      <td>${formatDate(l.dueDate)}</td>
      <td>${days} remaining</td>
      <td>${escapeHtml(l.officer || '')}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-primary me-1" data-id="${l.id}" data-action="edit">Edit</button>
        <button class="btn btn-sm btn-outline-danger" data-id="${l.id}" data-action="delete">Delete</button>
      </td>`;
      if (days <= 0) {
    // overdue (0 or negative)
    tr.querySelectorAll("td").forEach(td => {
        td.style.backgroundColor = "red";
        td.style.color = "white";
    });

} else if (days <= 7) {
    // due soon (1–7 days)
    tr.querySelectorAll("td").forEach(td => {
        td.style.backgroundColor = "yellow";
        td.style.color = "black";
    });

} else {
    // more than 7 days — normal (optional)
    tr.querySelectorAll("td").forEach(td => {
        td.style.backgroundColor = "";
        td.style.color = "";
    });
}
    tableBody.appendChild(tr);
  }
}

// add form submit
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const letter = {
      recipient: document.getElementById('recipient').value.trim(),
      subject: document.getElementById('subject').value.trim(),
      ref: document.getElementById('ref').value.trim(),
      dateIssued: document.getElementById('dateIssued').value,
      dueDate: document.getElementById('dueDate').value,
      officer: document.getElementById('officer').value.trim()
    };

    if (!letter.recipient || !letter.subject || !letter.dateIssued || !letter.dueDate) {
      alert('Please complete required fields.');
      return;
    }
    addLetter(letter);
    form.reset();
    // refresh
    loadAndRender();
    // open dashboard card updated count on index if user goes back
    alert('Letter saved ✓');
  });
}

// table action handler (edit/delete)
if (tableBody) {
  tableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const id = btn.dataset.id;
    const action = btn.dataset.action;
    if (action === 'edit') {
      openEditModal(id);
    } else if (action === 'delete') {
      if (confirm('Delete this letter? This action cannot be undone.')) {
        deleteLetter(id);
        loadAndRender();
      }
    }
  });
}

// search
if (searchBox) {
  searchBox.addEventListener('input', () => {
    const q = searchBox.value.trim().toLowerCase();
    let letters = getLetters();
    if (q) {
      letters = letters.filter(l =>
        (l.recipient || '').toLowerCase().includes(q) ||
        (l.subject || '').toLowerCase().includes(q) ||
        (l.ref || '').toLowerCase().includes(q) ||
        (l.tin || '').toLowerCase().includes(q)||
        (l.officer || '').toLowerCase().includes(q)
      );
    }
    letters.sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
    renderTable(letters);
    toggleEmptyState(letters.length === 0);
  });
}

if (clearSearchBtn) {
  clearSearchBtn.addEventListener('click', () => {
    searchBox.value = '';
    loadAndRender();
  });
}

// edit modal functions
function openEditModal(id) {
  const letters = getLetters();
  const letter = letters.find(x => x.id === id);
  if (!letter) return;
  document.getElementById('editId').value = letter.id;
  document.getElementById('editRecipient').value = letter.recipient;
  document.getElementById('editSubject').value = letter.subject;
  document.getElementById('editRef').value = letter.ref || '';
  document.getElementById('editOfficer').value = letter.officer || '';
  document.getElementById('editDateIssued').value = formatDate(letter.dateIssued);
  document.getElementById('editDueDate').value = formatDate(letter.dueDate);
  editModal.show();
}

const editForm = document.getElementById('editForm');
if (editForm) {
  editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('editId').value;
    const patch = {
      recipient: document.getElementById('editRecipient').value.trim(),
      subject: document.getElementById('editSubject').value.trim(),
      ref: document.getElementById('editRef').value.trim(),
      officer: document.getElementById('editOfficer').value.trim(),
      dateIssued: document.getElementById('editDateIssued').value,
      dueDate: document.getElementById('editDueDate').value
    };
    if (!patch.recipient || !patch.subject || !patch.dateIssued || !patch.dueDate) {
      alert('Please complete required fields.');
      return;
    }
    updateLetter(id, patch);
    editModal.hide();
    loadAndRender();
  });
}


// initial render
document.addEventListener('DOMContentLoaded', loadAndRender);
