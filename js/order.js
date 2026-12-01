'use strict';
/**
 * Місія 05 — форма навчального замовлення.
 * А: зв'язок картки страви з формою.
 * Б: перевірка імені, класу, страви та кількості.
 * В: вартість, підсумок і стани форми.
 */
const orderForm = document.getElementById('orderForm');
const selectedDishInput = document.getElementById('selectedDish');
const orderPrice = document.getElementById('orderPrice');
const orderSummary = document.getElementById('orderSummary');
const nameInput = document.getElementById('studentName');
const classSelect = document.getElementById('studentClass');
const quantityInput = document.getElementById('quantity');
const ALLOWED_CLASSES = ['10-А', '10-Б', '11-А', '11-Б', '11-В', '11-Г'];
let selectedDish = null;

function isValidQuantity(value) {
    // Порожнє значення, ціле число, межі 1–5.
    if (String(value).trim() === '')
        return false;
    const number = Number(value);
    if (!Number.isInteger(number))
        return false;
    return number >= 1 && number <= 5; // від'ємні та 0 не проходять
}

function selectDish(dish) {
    selectedDish = dish;
    selectedDishInput.value = dish.name;
    setFieldError('selectedDish', '');
    updatePrice();
    orderSummary.hidden = true;
    document.getElementById('order').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setFieldError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const error = document.getElementById(({ studentName: 'nameError', studentClass: 'classError', selectedDish: 'dishError', quantity: 'quantityError' })[fieldId]);
    input.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message;
}

function getQuantityError(value) {
    const text = String(value).trim();
    if (text === '')
        return 'Вкажіть кількість порцій.';
    if (Number(text) < 0)
        return 'Кількість не може бути від\'ємною.';
    if (!isValidQuantity(text))
        return 'Кількість — ціле число від 1 до 5.';
    return '';
}

function validateOrder() {
    const name = nameInput.value.trim();
    const errors = {
        studentName: name === '' ? 'Введіть ім\'я.'
            : name.length < 2 ? 'Ім\'я має містити щонайменше 2 символи.' : '',
        studentClass: ALLOWED_CLASSES.includes(classSelect.value) ? '' : 'Оберіть клас зі списку.',
        selectedDish: selectedDish ? '' : 'Оберіть страву в меню (кнопка «Замовити»).',
        quantity: getQuantityError(quantityInput.value)
    };
    let firstInvalid = null;
    for (const [fieldId, message] of Object.entries(errors)) {
        setFieldError(fieldId, message);
        if (message && !firstInvalid)
            firstInvalid = document.getElementById(fieldId);
    }
    if (firstInvalid) {
        firstInvalid.focus();
        return false;
    }
    return true;
}

function calculateTotal() {
    if (!selectedDish || !isValidQuantity(quantityInput.value))
        return null;
    return selectedDish.price * Number(quantityInput.value);
}

function updatePrice() {
    if (!selectedDish) {
        orderPrice.textContent = 'Вартість: оберіть страву';
        return;
    }
    const total = calculateTotal();
    orderPrice.textContent = total === null
        ? `Ціна за порцію: ${selectedDish.price} грн`
        : `Ціна за порцію: ${selectedDish.price} грн · Разом: ${total} грн`;
}

function resetConfirmation() {
    orderSummary.hidden = true;
    updatePrice();
}

function showSummary(total) {
    orderSummary.replaceChildren();
    const title = document.createElement('strong');
    title.textContent = 'Дані перевірено. Навчальне замовлення сформовано.';
    const list = document.createElement('ul');
    const rows = [
        `Учень: ${nameInput.value.trim()} (${classSelect.value})`,
        `Страва: ${selectedDish.name}`,
        `Кількість: ${Number(quantityInput.value)} × ${selectedDish.price} грн`,
        `Разом: ${total} грн`
    ];
    for (const row of rows) {
        const li = document.createElement('li');
        li.textContent = row; // textContent — без ризику вставки HTML
        list.append(li);
    }
    const note = document.createElement('p');
    note.textContent = 'Замовлення не надіслано.';
    orderSummary.append(title, list, note);
    orderSummary.hidden = false;
}

// Помилку кількості показуємо одразу під час введення (напр. «-2»).
quantityInput.addEventListener('input', () => {
    setFieldError('quantity', getQuantityError(quantityInput.value));
});
orderForm.addEventListener('input', resetConfirmation);
orderForm.addEventListener('change', resetConfirmation);
orderForm.addEventListener('submit', event => {
    event.preventDefault();
    orderSummary.hidden = true;
    if (!validateOrder())
        return;
    showSummary(calculateTotal());
});

window.CanteenOrder = { selectDish, isValidQuantity };
