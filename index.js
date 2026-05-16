'use strict';

const colors = {
  YELLOW: 'yellow',
  GREEN: 'green',
  BLUE: 'blue',
  RED: 'red',
  PURPLE: 'purple',
};

const MOCK_NOTES = [
  {
    id: 1,
    title: 'Flexbox (CSS)',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
    color: colors.YELLOW,
    isFavorite: true,
  },
  {
    id: 2,
    title: 'Objects (JavaScript)',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
    color: colors.GREEN,
    isFavorite: false,
  },
  {
    id: 3,
    title: 'Objects (JavaScript)',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor',
    color: colors.BLUE,
    isFavorite: false,
  },
  {
    id: 4,
    title: 'Flexbox (CSS)',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor',
    color: colors.RED,
    isFavorite: true,
  },
  {
    id: 5,
    title: 'Objects (JavaScript)',
    content: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor',
    color: colors.PURPLE,
    isFavorite: false,
  },
];

const model = {
  notes: [...MOCK_NOTES],
  isShowOnlyFavorite: false,
  nextId: MOCK_NOTES.length + 1,

  addNote(title, content, color) {
    const note = {
      id: this.nextId++,
      title,
      content,
      color,
      isFavorite: false,
    };
    this.notes.unshift(note);
    this.updateNotesView();
  },

  deleteNote(id) {
    this.notes = this.notes.filter((note) => note.id !== id);
    this.updateNotesView();
  },

  toggleFavorite(id) {
    const note = this.notes.find((note) => note.id === id);
    if (note) {
      note.isFavorite = !note.isFavorite;
      this.updateNotesView();
    }
  },

  toggleShowOnlyFavorite(value) {
    this.isShowOnlyFavorite = value;
    this.updateNotesView();
  },

  updateNotesView() {
    const notesToRender = this.isShowOnlyFavorite
      ? this.notes.filter((note) => note.isFavorite)
      : this.notes;

    view.renderNotes(notesToRender);
    view.renderNotesCount(this.notes.length);
  },
};

const view = {
  notesList: null,
  messagesBox: null,
  notesCountEl: null,

  init() {
    this.notesList = document.querySelector('.notes-list');
    this.messagesBox = document.querySelector('.messages-box');
    this.notesCountEl = document.querySelector('.notes-count');

    this.renderNotes(model.notes);
    this.renderNotesCount(model.notes.length);
    this.bindForm();
    this.bindFilter();
  },

  renderNotes(notes) {
    this.notesList.innerHTML = '';

    if (notes.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'notes-empty';
      empty.textContent =
        'You don\'t have any notes yet. Fill in the fields above and create your first note!';
      this.notesList.appendChild(empty);
      return;
    }

    notes.forEach((note) => {
      const li = this.createNoteElement(note);
      this.notesList.appendChild(li);
    });
  },

  createNoteElement(note) {
    const li = document.createElement('li');
    li.className = `note-card note-card--${note.color}`;
    li.dataset.id = note.id;

    const favoriteIcon = note.isFavorite ? '❤️' : '🤍';

    li.innerHTML = `
      <div class="note-card__header">
        <h3 class="note-card__title">${this.escapeHtml(note.title)}</h3>
        <div class="note-card__actions">
          <button
            class="note-card__btn note-card__btn--favorite ${note.isFavorite ? 'is-favorite' : ''}"
            data-id="${note.id}"
            aria-label="${note.isFavorite ? 'Remove from favourites' : 'Add to favourites'}"
          >${favoriteIcon}</button>
          <button
            class="note-card__btn note-card__btn--delete"
            data-id="${note.id}"
            aria-label="Delete note"
          >🗑️</button>
        </div>
      </div>
      <div class="note-card__body">
        <p>${this.escapeHtml(note.content)}</p>
      </div>
    `;

    li.querySelector('.note-card__btn--favorite').addEventListener('click', () => {
      controller.toggleFavorite(note.id);
    });

    li.querySelector('.note-card__btn--delete').addEventListener('click', () => {
      controller.deleteNote(note.id);
    });

    return li;
  },

  renderNotesCount(count) {
    this.notesCountEl.textContent = count;
  },

  showMessage(text, type = 'success') {
    const icons = {
      success: '✅',
      error: '⚠️',
      info: '🗑️',
    };

    const message = document.createElement('div');
    message.className = `message message--${type}`;
    message.innerHTML = `
      <span class="message__icon">${icons[type] || '✅'}</span>
      <span>${text}</span>
    `;

    this.messagesBox.appendChild(message);

    setTimeout(() => {
      message.classList.add('hiding');
      message.addEventListener('animationend', () => message.remove());
    }, 3000);
  },

  bindForm() {
    const form = document.querySelector('.note-form');

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const title = form.elements['title'].value.trim();
      const content = form.elements['content'].value.trim();
      const colorInput = form.elements['color'];
      const color = [...colorInput].find((r) => r.checked)?.value || colors.YELLOW;

      controller.addNote(title, content, color, form);
    });
  },

  bindFilter() {
    const checkbox = document.getElementById('filter-favorite');
    checkbox.addEventListener('change', () => {
      controller.toggleShowOnlyFavorite(checkbox.checked);
    });
  },

  escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },
};

const controller = {
  addNote(title, content, color, form) {
    if (!title || !content) {
      view.showMessage('Please fill in all fields', 'error');
      return;
    }

    if (title.length > 50) {
      view.showMessage('Title must be 50 characters or fewer', 'error');
      return;
    }

    model.addNote(title, content, color);
    form.reset();
    const yellowRadio = form.querySelector('.radio[value="yellow"]');
    if (yellowRadio) yellowRadio.checked = true;

    view.showMessage('Note added', 'success');
  },

  deleteNote(id) {
    model.deleteNote(id);
    view.showMessage('Note deleted', 'info');
  },

  toggleFavorite(id) {
    model.toggleFavorite(id);
  },

  toggleShowOnlyFavorite(value) {
    model.toggleShowOnlyFavorite(value);
  },
};

function init() {
  view.init();
}

init();
