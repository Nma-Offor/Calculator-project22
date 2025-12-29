/* =========================
   STATE MODEL (OBJECT)
========================= */
const state = {
  displayValue: "0",
  tokens: [],
  currentNumber: "",
  error: null
};

/* =========================
   OPERATOR MAP (OBJECT)
========================= */
const operators = {
  "+": {
    precedence: 1,
    associativity: "left",
    operate: (a, b) => a + b
  },
  "-": {
    precedence: 1,
    associativity: "left",
    operate: (a, b) => a - b
  },
  "*": {
    precedence: 2,
    associativity: "left",
    operate: (a, b) => a * b
  },
  "/": {
    precedence: 2,
    associativity: "left",
    operate: (a, b) => {
      if (b === 0) throw new Error("Cannot divide by zero");
      return a / b;
    }
  }
};

/* =========================
   DISPLAY
========================= */
function updateDisplay(value) {
  document.getElementById("display").textContent = value;
}

/* =========================
   INPUT HANDLERS
========================= */
function onDigit(d) {
  if (state.error) return;
  state.currentNumber += d;
  state.displayValue = state.currentNumber;
  updateDisplay(state.displayValue);
}

function onDecimal() {
  if (state.error) return;
  if (!state.currentNumber.includes(".")) {
    state.currentNumber = state.currentNumber || "0";
    state.currentNumber += ".";
    updateDisplay(state.currentNumber);
  }
}

function onOperator(op) {
  if (state.error) return;

  // Handle negative numbers
  if (
    state.currentNumber === "" &&
    (state.tokens.length === 0 || state.tokens[state.tokens.length - 1] === "(")
  ) {
    state.currentNumber = "-";
    updateDisplay(state.currentNumber);
    return;
  }

  pushCurrentNumber();
  const last = state.tokens[state.tokens.length - 1];

  if (operators[last]) {
    state.tokens[state.tokens.length - 1] = op; // replace operator
  } else {
    state.tokens.push(op);
  }

  updateDisplay(state.tokens.join(" "));
}

function onParen(p) {
  if (state.error) return;
  pushCurrentNumber();
  state.tokens.push(p);
  updateDisplay(state.tokens.join(" "));
}

function onDelete() {
  if (state.error) return;

  if (state.currentNumber) {
    state.currentNumber = state.currentNumber.slice(0, -1);
    updateDisplay(state.currentNumber || "0");
  } else {
    state.tokens.pop();
    updateDisplay(state.tokens.join(" ") || "0");
  }
}

function onClear() {
  state.displayValue = "0";
  state.tokens = [];
  state.currentNumber = "";
  state.error = null;
  updateDisplay("0");
}

function onEquals() {
  try {
    if (state.error) return;
    pushCurrentNumber();
    if (state.tokens.length === 0) throw new Error("Empty expression");

    const result = evaluateExpression(state.tokens);
    state.displayValue = String(result);
    state.tokens = [];
    state.currentNumber = state.displayValue;
    updateDisplay(state.displayValue);
  } catch (err) {
    state.error = err.message;
    updateDisplay(state.error);
  }
}

/* =========================
   TOKEN BUILDER
========================= */
function pushCurrentNumber() {
  if (state.currentNumber !== "") {
    if (state.currentNumber === "-") throw new Error("Invalid expression");
    state.tokens.push(state.currentNumber);
    state.currentNumber = "";
  }
}

/* =========================
   EVALUATOR (TWO-STACK)
========================= */
function evaluateExpression(tokens) {
  const values = [];
  const ops = [];

  function applyOperator() {
    const op = ops.pop();
    const b = values.pop();
    const a = values.pop();
    values.push(operators[op].operate(a, b));
  }

  for (let token of tokens) {
    if (!isNaN(token)) {
      values.push(Number(token));
    } else if (operators[token]) {
      while (
        ops.length &&
        operators[ops[ops.length - 1]] &&
        operators[ops[ops.length - 1]].precedence >= operators[token].precedence
      ) {
        applyOperator();
      }
      ops.push(token);
    } else if (token === "(") {
      ops.push(token);
    } else if (token === ")") {
      while (ops.length && ops[ops.length - 1] !== "(") {
        applyOperator();
      }
      if (!ops.length) throw new Error("Mismatched parentheses");
      ops.pop();
    }
  }

  while (ops.length) {
    if (ops[ops.length - 1] === "(") throw new Error("Mismatched parentheses");
    applyOperator();
  }

  return values[0];
}
