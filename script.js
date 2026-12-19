/* Income & Expense Tracker - vanilla JavaScript (ES6+) */
'use strict';

const STORAGE_KEY = 'expense-tracker:transactions';
const THEME_KEY = 'expense-tracker:theme';

// ---------- DOM references ----------
const $ = (id) => document.getElementById(id);
const form = $('txForm');
const fields = ['description', 'amount', 'type', 'category', 'date'];
const listEl = $('txList');
const emptyEl = $('emptyState');
const filterEl = $('filterType');
const submitBtn = $('submitBtn');
const cancelBtn = $('cancelEdit');

// ---------- State ----------
let transactions = loadTransactions();
let editingId = null;

// ---------- Storage helpers ----------
function loadTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}
const saveTransactions = () =>
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));

// ---------- Formatting ----------
const formatMoney = (n) =>
  '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (iso) =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const todayISO = () => new Date().toISOString().split('T')[0];

// ---------- Validation ----------
function validate(data) {
  const errors = {};
  if (!data.description.trim()) errors.description = 'Description is required.';
  if (data.amount === '' || Number.isNaN(Number(data.amount))) errors.amount = 'Enter a valid amount.';
  else if (Number(data.amount) <= 0) errors.amount = 'Amount must be greater than 0.';
  if (!data.type) errors.type = 'Please select a type.';
  if (!data.category) errors.category = 'Please select a category.';
  if (!data.date) errors.date = 'Please pick a date.';
  return errors;
}

function showErrors(errors) {
  fields.forEach((name) => {
    $(`${name}Error`).textContent = errors[name] || '';
    $(name).closest('.field').classList.toggle('invalid', Boolean(errors[name]));
  });
}

// ---------- Rendering ----------
function calculateTotals(list) {
  const totalIncome = list.filter(({ type }) => type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalExpense = list.filter(({ type }) => type === 'expense').reduce((s, t) => s + t.amount, 0);
  return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
}

function renderSummary() {
  const { totalIncome, totalExpense, balance } = calculateTotals(transactions);
  $('totalIncome').textContent = formatMoney(totalIncome);
  $('totalExpense').textContent = formatMoney(totalExpense);
  $('balance').textContent = formatMoney(balance);
  $('balance').style.color = balance < 0 ? 'var(--expense)' : '';
}

function renderList() {
  const filter = filterEl.value;
  const visible = transactions
    .filter(({ type }) => filter === 'all' || type === filter)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  listEl.innerHTML = visible
    .map(({ id, description, amount, type, category, date }) => `
      <li class="tx-item ${type}" data-id="${id}">
        <div class="tx-info">
          <div class="tx-desc">${escapeHTML(description)}</div>
          <div class="tx-meta">${escapeHTML(category)} · ${formatDate(date)}</div>
        </div>
        <div class="tx-right">
          <span class="tx-amount">${type === 'income' ? '+' : '-'}${formatMoney(amount)}</span>
          <button class="btn btn-edit" data-action="edit" aria-label="Edit ${escapeHTML(description)}">✏️</button>
          <button class="btn btn-delete" data-action="delete" aria-label="Delete ${escapeHTML(description)}">🗑️</button>
        </div>
      </li>`)
    .join('');

  emptyEl.hidden = visible.length > 0;
  if (!visible.length && transactions.length) {
    emptyEl.textContent = '🔍 No transactions match this filter.';
  } else {
    emptyEl.textContent = '🪙 No transactions yet. Add your first one using the form!';
  }
}

function renderCategories() {
  const expenses = transactions.filter(({ type }) => type === 'expense');
  $('categorySection').hidden = expenses.length === 0;
  const byCategory = expenses.reduce((acc, { category, amount }) => {
    acc[category] = (acc[category] || 0) + amount;
    return acc;
  }, {});
  const max = Math.max(0, ...Object.values(byCategory));
  $('categoryBars').innerHTML = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, total]) => `
      <div class="bar-row">
        <div class="bar-label"><span>${escapeHTML(cat)}</span><span>${formatMoney(total)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${(total / max) * 100}%"></div></div>
      </div>`)
    .join('');
}

const render = () => {
  renderSummary();
  renderList();
  renderCategories();
};

// Prevent HTML injection from user-entered text
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML.replace(/"/g, '&quot;');
}

// ---------- Actions ----------
function getFormData() {
  const [description, amount, type, category, date] = fields.map((name) => $(name).value);
  return { description, amount, type, category, date };
}

function resetForm() {
  form.reset();
  $('date').value = todayISO();
  showErrors({});
  editingId = null;
  submitBtn.textContent = 'Add Transaction';
  cancelBtn.hidden = true;
}

function handleSubmit(event) {
  event.preventDefault();
  const data = getFormData();
  const errors = validate(data);
  showErrors(errors);
  if (Object.keys(errors).length) return;

  const tx = {
    id: editingId ?? Date.now(),
    description: data.description.trim(),
    amount: Math.round(Number(data.amount) * 100) / 100,
    type: data.type,
    category: data.category,
    date: data.date,
  };

  transactions = editingId
    ? transactions.map((t) => (t.id === editingId ? tx : t))
    : [...transactions, tx];

  saveTransactions();
  resetForm();
  render();
}

function startEdit(id) {
  const tx = transactions.find((t) => t.id === id);
  if (!tx) return;
  fields.forEach((name) => ($(name).value = tx[name]));
  editingId = id;
  submitBtn.textContent = 'Save Changes';
  cancelBtn.hidden = false;
  $('description').focus();
}

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  if (editingId === id) resetForm();
  saveTransactions();
  render();
}

function handleListClick(event) {
  const btn = event.target.closest('button[data-action]');
  if (!btn) return;
  const id = Number(btn.closest('.tx-item').dataset.id);
  if (btn.dataset.action === 'delete') deleteTransaction(id);
  if (btn.dataset.action === 'edit') startEdit(id);
}

// ---------- Bonus: CSV export ----------
function exportCSV() {
  if (!transactions.length) return alert('Nothing to export yet.');
  const header = ['Date', 'Description', 'Type', 'Category', 'Amount'];
  const rows = transactions.map(({ date, description, type, category, amount }) =>
    [date, `"${description.replace(/"/g, '""')}"`, type, category, amount].join(','));
  const blob = new Blob([[header.join(','), ...rows].join('\n')], { type: 'text/csv' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'transactions.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}

// ---------- Bonus: dark mode ----------
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $('themeToggle').textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
}
function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
}

// ---------- Init ----------
form.addEventListener('submit', handleSubmit);
cancelBtn.addEventListener('click', resetForm);
listEl.addEventListener('click', handleListClick);
filterEl.addEventListener('change', renderList);
$('exportBtn').addEventListener('click', exportCSV);
$('themeToggle').addEventListener('click', toggleTheme);

applyTheme(localStorage.getItem(THEME_KEY) || 'light');
$('date').value = todayISO();
render();
