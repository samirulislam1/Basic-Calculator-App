// Calculator state variables
let display = document.getElementById('display');
let currentInput = '';
let operator = null;
let previousInput = '';
let shouldResetDisplay = false;
let justCalculated = false;

// Initialize calculator
function init() {
    display.focus();
    display.value = '';
}

// Handle number input
function appendNumber(num) {
    if (justCalculated) {
        clearDisplay();
        justCalculated = false;
    }
    
    if (shouldResetDisplay) {
        display.value = '';
        shouldResetDisplay = false;
    }
    
    // Handle decimal point
    if (num === '.') {
        const currentDisplayValue = getCurrentNumber();
        if (currentDisplayValue.includes('.')) return;
        if (currentDisplayValue === '') {
            display.value += '0.';
            return;
        }
    }
    
    display.value += num;
    updateCursorPosition();
}

// Handle operator input
function appendOperator(op) {
    const displayValue = display.value.trim();
    if (displayValue === '' || displayValue === 'Error') return;
    
    // If there's already an operator at the end, replace it
    if (isOperator(displayValue.slice(-1)) || displayValue.endsWith(' ')) {
        display.value = displayValue.replace(/[\+\-\*\/×]\s*$/, '');
    }
    
    // Auto-calculate if there's a pending operation
    if (hasCompleteExpression()) {
        calculate();
    }
    
    const opDisplay = op === '*' ? '×' : op;
    display.value += ` ${opDisplay} `;
    shouldResetDisplay = false;
    justCalculated = false;
    updateCursorPosition();
}

// Calculate the result
function calculate() {
    const expression = display.value.trim();
    if (expression === '' || expression === 'Error') return;
    
    try {
        // Parse the expression
        const result = evaluateExpression(expression);
        
        if (result === null || !isFinite(result)) {
            showError();
            return;
        }
        
        // Format result to avoid floating point errors
        const formattedResult = formatResult(result);
        display.value = formattedResult;
        justCalculated = true;
        updateCursorPosition();
        
    } catch (error) {
        showError();
    }
}

// Evaluate mathematical expression safely
function evaluateExpression(expression) {
    // Replace × with * for evaluation
    expression = expression.replace(/×/g, '*');
    
    // Basic validation - only allow numbers, operators, spaces, and decimal points
    if (!/^[\d\+\-\*\/\.\s]+$/.test(expression)) {
        throw new Error('Invalid expression');
    }
    
    // Split by operators while keeping them
    const tokens = expression.split(/(\s*[\+\-\*\/]\s*)/).filter(token => token.trim() !== '');
    
    if (tokens.length < 3) return null;
    
    // Convert to numbers and operators
    const numbers = [];
    const operators = [];
    
    for (let i = 0; i < tokens.length; i++) {
        if (i % 2 === 0) {
            // Should be a number
            const num = parseFloat(tokens[i].trim());
            if (isNaN(num)) throw new Error('Invalid number');
            numbers.push(num);
        } else {
            // Should be an operator
            const op = tokens[i].trim();
            if (!['+', '-', '*', '/'].includes(op)) throw new Error('Invalid operator');
            operators.push(op);
        }
    }
    
    // Handle multiplication and division first
    for (let i = 0; i < operators.length; i++) {
        if (operators[i] === '*' || operators[i] === '/') {
            let result;
            if (operators[i] === '*') {
                result = numbers[i] * numbers[i + 1];
            } else {
                if (numbers[i + 1] === 0) throw new Error('Division by zero');
                result = numbers[i] / numbers[i + 1];
            }
            
            numbers.splice(i, 2, result);
            operators.splice(i, 1);
            i--;
        }
    }
    
    // Handle addition and subtraction
    for (let i = 0; i < operators.length; i++) {
        let result;
        if (operators[i] === '+') {
            result = numbers[i] + numbers[i + 1];
        } else {
            result = numbers[i] - numbers[i + 1];
        }
        
        numbers.splice(i, 2, result);
        operators.splice(i, 1);
        i--;
    }
    
    return numbers[0];
}

// Format result to handle floating point precision
function formatResult(num) {
    // Round to 10 decimal places to avoid floating point errors
    const rounded = Math.round(num * 10000000000) / 10000000000;
    
    // Convert to string and remove unnecessary trailing zeros
    let str = rounded.toString();
    
    // If it's a very long decimal, use scientific notation for very large/small numbers
    if (Math.abs(rounded) > 999999999999 || (Math.abs(rounded) < 0.000001 && rounded !== 0)) {
        str = rounded.toExponential(6);
    }
    
    return str;
}

// Clear display
function clearDisplay() {
    display.value = '';
    resetCalculatorState();
    display.focus();
}

// Delete last character
function deleteLast() {
    if (display.value.length > 0) {
        display.value = display.value.slice(0, -1);
        updateCursorPosition();
    }
}

// Show error state
function showError() {
    display.value = 'Error';
    display.classList.add('error');
    setTimeout(() => {
        display.classList.remove('error');
        clearDisplay();
    }, 2000);
}

// Reset calculator state
function resetCalculatorState() {
    currentInput = '';
    operator = null;
    previousInput = '';
    shouldResetDisplay = false;
    justCalculated = false;
}

// Get current number being typed
function getCurrentNumber() {
    const expression = display.value;
    const parts = expression.split(/[\+\-\*\/×]\s*/);
    return parts[parts.length - 1].trim();
}

// Check if character is an operator
function isOperator(char) {
    return ['+', '-', '*', '/', '×'].includes(char);
}

// Check if expression has complete operation
function hasCompleteExpression() {
    const expression = display.value.trim();
    const operatorCount = (expression.match(/[\+\-\*\/×]/g) || []).length;
    const numbers = expression.split(/[\+\-\*\/×]/).filter(n => n.trim() !== '');
    return operatorCount > 0 && numbers.length > operatorCount;
}

// Update cursor position to end
function updateCursorPosition() {
    setTimeout(() => {
        display.setSelectionRange(display.value.length, display.value.length);
    }, 0);
}

// Handle keyboard input on the display
display.addEventListener('input', function(e) {
    const value = e.target.value;
    const lastChar = value.slice(-1);
    
    // Prevent invalid characters
    const validChars = /^[\d\+\-\*\/×\.\s]*$/;
    if (!validChars.test(value)) {
        e.target.value = value.slice(0, -1);
        return;
    }
    
    // Handle operator formatting
    if (isOperator(lastChar)) {
        e.preventDefault();
        appendOperator(lastChar === '×' ? '*' : lastChar);
        return;
    }
    
    justCalculated = false;
});

// Handle special keyboard events
display.addEventListener('keydown', function(e) {
    const key = e.key;
    
    // Handle Enter key for calculation
    if (key === 'Enter') {
        e.preventDefault();
        calculate();
        return;
    }
    
    // Handle Escape for clear
    if (key === 'Escape') {
        e.preventDefault();
        clearDisplay();
        return;
    }
    
    // Handle Backspace
    if (key === 'Backspace') {
        // Let the default backspace behavior work
        setTimeout(() => updateCursorPosition(), 0);
        return;
    }
    
    // Handle operators
    if (['+', '-', '*', '/'].includes(key)) {
        e.preventDefault();
        appendOperator(key);
        return;
    }
    
    // Handle equals sign
    if (key === '=') {
        e.preventDefault();
        calculate();
        return;
    }
    
    // Allow numbers and decimal point
    if ((key >= '0' && key <= '9') || key === '.') {
        // Let the default behavior work, but handle special cases
        if (justCalculated && key !== '.') {
            e.preventDefault();
            clearDisplay();
            appendNumber(key);
        }
        return;
    }
    
    // Block other keys except navigation and control keys
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Delete', 'Tab'].includes(key)) {
        e.preventDefault();
    }
});

// Global keyboard event handler for when display is not focused
document.addEventListener('keydown', function(e) {
    // Only handle if display is not focused
    if (document.activeElement !== display) {
        const key = e.key;
        
        if (key >= '0' && key <= '9' || key === '.') {
            e.preventDefault();
            appendNumber(key);
            display.focus();
        } else if (['+', '-', '*', '/'].includes(key)) {
            e.preventDefault();
            appendOperator(key);
            display.focus();
        } else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            calculate();
            display.focus();
        } else if (key === 'Escape' || key.toLowerCase() === 'c') {
            e.preventDefault();
            clearDisplay();
            display.focus();
        } else if (key === 'Backspace') {
            e.preventDefault();
            deleteLast();
            display.focus();
        }
    }
});

// Initialize the calculator when page loads
window.addEventListener('load', init);

// Keep focus on display for better user experience
display.addEventListener('blur', function() {
    setTimeout(() => {
        if (document.activeElement.tagName !== 'BUTTON') {
            display.focus();
        }
    }, 100);
});