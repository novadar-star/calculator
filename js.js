const MAX_DIGITS = 12;
const SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷", "^": "^" };

const display = document.querySelector("#display");
const history = document.querySelector("#history");
const keys = document.querySelector(".keys");

let current; // what is on the screen, as text
let first; // the number before the operator
let operator;
let startFresh; // true when the next digit begins a new number

function reset() {
    current = "0";
    first = null;
    operator = null;
    startFresh = true;
    history.textContent = "";
}

function operate(a, b, sign) {
    switch (sign) {
        case "+": return a + b;
        case "-": return a - b;
        case "*": return a * b;
        case "/": return a / b;
        case "^": return a ** b;
    }
}

// Rounds away computer noise, so 0.1 + 0.2 shows 0.3
function format(number) {
    const rounded = Number(number.toPrecision(MAX_DIGITS));
    return String(Object.is(rounded, -0) ? 0 : rounded);
}

function show() {
    display.textContent = current.replace("-", "−").replace("e−", "e-");
    display.classList.toggle("long", current.length > 13);
    keys.querySelectorAll(".operator").forEach((key) =>
        key.classList.toggle("active", startFresh && operator === key.dataset.key),
    );
}

function fail(message) {
    reset();
    current = message;
}

function hasError() {
    return Number.isNaN(Number(current));
}

function pressDigit(digit) {
    if (startFresh) {
        if (!operator) history.textContent = "";
        current = digit === "." ? "0." : digit;
        startFresh = false;
        return;
    }
    if (digit === "." && current.includes(".")) return;
    if (current.replace(/\D/g, "").length >= MAX_DIGITS) return;
    current = current === "0" && digit !== "." ? digit : current + digit;
}

// Works out "first operator current". Returns false if there is no answer.
function calculate() {
    const second = Number(current);
    if (operator === "/" && second === 0) {
        fail("Can't divide by 0");
        return false;
    }
    const result = operate(first, second, operator);
    if (!Number.isFinite(result)) {
        fail(Number.isNaN(result) ? "No real answer" : "Too big");
        return false;
    }
    current = format(result);
    return true;
}

function pressOperator(sign) {
    if (hasError()) return;
    if (operator && !startFresh && !calculate()) return;
    first = Number(current);
    current = format(first);
    operator = sign;
    startFresh = true;
    history.textContent = `${current} ${SYMBOLS[sign]}`;
}

function pressEquals() {
    if (!operator || startFresh) return;
    const sum = `${format(first)} ${SYMBOLS[operator]} ${format(Number(current))} =`;
    if (!calculate()) return;
    history.textContent = sum;
    first = null;
    operator = null;
    startFresh = true;
}

function pressBackspace() {
    if (hasError()) return reset();
    if (startFresh) return;
    current = current.length > 1 ? current.slice(0, -1) : "0";
}

function press(key) {
    if (/^[\d.]$/.test(key)) pressDigit(key);
    else if (key in SYMBOLS) pressOperator(key);
    else if (key === "=") pressEquals();
    else if (key === "C") pressBackspace();
    else if (key === "AC") reset();
    show();
}

keys.addEventListener("click", (event) => {
    const key = event.target.closest("button")?.dataset.key;
    if (key) press(key);
});

const KEYBOARD = { Enter: "=", Backspace: "C", Escape: "AC", x: "*" };

document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = KEYBOARD[event.key] ?? event.key;
    if (!keys.querySelector(`[data-key="${CSS.escape(key)}"]`)) return;
    event.preventDefault(); // stops Enter from also pressing the focused button
    press(key);
});

reset();
show();
