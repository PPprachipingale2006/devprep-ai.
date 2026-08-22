// Custom Code Editor Module

export class CodeEditor {
  /**
   * Creates a CodeEditor instance.
   * @param {HTMLTextAreaElement} textarea - The textarea element.
   * @param {HTMLElement} gutter - The gutter element for line numbers.
   * @param {HTMLElement} [statusEl] - Optional status element for line/char stats.
   */
  constructor(textarea, gutter, statusEl = null) {
    this.textarea = textarea;
    this.gutter = gutter;
    this.statusEl = statusEl;

    this.init();
  }

  /**
   * Initializes event listeners.
   */
  init() {
    // Basic binding
    this.textarea.addEventListener("input", () => {
      this.updateGutter();
      this.updateStatus();
    });

    this.textarea.addEventListener("scroll", () => {
      this.gutter.scrollTop = this.textarea.scrollTop;
    });

    this.textarea.addEventListener("keydown", (e) => this.handleKeydown(e));

    // Initial render
    this.updateGutter();
    this.updateStatus();
  }

  /**
   * Sets value and updates UI.
   * @param {string} val 
   */
  setValue(val) {
    this.textarea.value = val;
    this.updateGutter();
    this.updateStatus();
  }

  /**
   * Gets current value.
   * @returns {string}
   */
  getValue() {
    return this.textarea.value;
  }

  /**
   * Updates line numbers in the gutter.
   */
  updateGutter() {
    const lines = this.textarea.value.split("\n");
    const lineCount = Math.max(1, lines.length);
    let gutterHTML = "";
    for (let i = 1; i <= lineCount; i++) {
      gutterHTML += `<div>${i}</div>`;
    }
    this.gutter.innerHTML = gutterHTML;
    
    // Sync scroll
    this.gutter.scrollTop = this.textarea.scrollTop;
  }

  /**
   * Updates character/line display status.
   */
  updateStatus() {
    if (!this.statusEl) return;
    const text = this.textarea.value;
    const lines = text.split("\n").length;
    const chars = text.length;
    this.statusEl.textContent = `Lines: ${lines} | Chars: ${chars}`;
  }

  /**
   * Keydown handler for editor shortcuts (Tab, Brackets, Quotes).
   * @param {KeyboardEvent} e 
   */
  handleKeydown(e) {
    const textarea = this.textarea;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const value = textarea.value;

    // 1. Tab Indentation support (4 spaces)
    if (e.key === "Tab") {
      e.preventDefault();
      textarea.value = value.substring(0, start) + "    " + value.substring(end);
      textarea.selectionStart = textarea.selectionEnd = start + 4;
      this.updateGutter();
      this.updateStatus();
      // Trigger input event
      textarea.dispatchEvent(new Event("input"));
      return;
    }

    // 2. Auto-closing characters mapping
    const pairs = {
      "(": ")",
      "[": "]",
      "{": "}",
      '"': '"',
      "'": "'"
    };

    if (pairs[e.key] !== undefined) {
      e.preventDefault();
      const closingChar = pairs[e.key];
      
      // If text is selected, wrap it
      if (start !== end) {
        const selectedText = value.substring(start, end);
        textarea.value = value.substring(0, start) + e.key + selectedText + closingChar + value.substring(end);
        textarea.selectionStart = start + 1;
        textarea.selectionEnd = end + 1;
      } else {
        // Insert pair and place cursor in between
        textarea.value = value.substring(0, start) + e.key + closingChar + value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 1;
      }

      this.updateGutter();
      this.updateStatus();
      textarea.dispatchEvent(new Event("input"));
    }
  }
}
