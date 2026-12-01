import type { Diagnostic, Position, Span, Token, TokenType } from "./types";

const keywords: Record<string, TokenType> = {
  LET: "LET", PRINT: "PRINT", IF: "IF", ELSE: "ELSE", WHILE: "WHILE",
  TRUE: "TRUE", FALSE: "FALSE", AND: "AND", OR: "OR", NOT: "NOT"
};

export function tokenize(source: string): { tokens: Token[]; diagnostics: Diagnostic[] } {
  const tokens: Token[] = [], diagnostics: Diagnostic[] = [];
  let start = 0, current = 0, line = 1, column = 1, startLine = 1, startColumn = 1;
  const atEnd = () => current >= source.length;
  const peek = () => source[current] ?? "\0";
  const peekNext = () => source[current + 1] ?? "\0";
  const advance = () => { const ch = source[current++]; if (ch === "\n") { line++; column = 1; } else column++; return ch; };
  const match = (expected: string) => { if (atEnd() || peek() !== expected) return false; advance(); return true; };
  const span = (): Span => ({ start: { line: startLine, column: startColumn, offset: start }, end: { line, column, offset: current } });
  const add = (type: TokenType, literal?: string | number | boolean) => tokens.push({ type, lexeme: source.slice(start, current), literal, span: span() });
  while (!atEnd()) {
    start = current; startLine = line; startColumn = column;
    const c = advance();
    if (c === " " || c === "\r" || c === "\t" || c === "\n") continue;
    if (c === "#") { while (!atEnd() && peek() !== "\n") advance(); continue; }
    if (/[0-9]/.test(c)) {
      while (/[0-9]/.test(peek())) advance();
      if (peek() === "." && /[0-9]/.test(peekNext())) { advance(); while (/[0-9]/.test(peek())) advance(); }
      add("NUMBER", Number(source.slice(start, current))); continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      while (/[A-Za-z0-9_]/.test(peek())) advance();
      const word = source.slice(start, current), type = keywords[word] ?? "IDENTIFIER";
      add(type, type === "TRUE" ? true : type === "FALSE" ? false : undefined); continue;
    }
    if (c === '"') {
      while (!atEnd() && peek() !== '"') { if (peek() === "\n") break; if (peek() === "\\") advance(); advance(); }
      if (atEnd() || peek() !== '"') {
        diagnostics.push({ message: "Unterminated string literal.", line: startLine, column: startColumn, endColumn: column, suggestion: 'Close the string with a double quote (").', severity: "error" });
        continue;
      }
      advance(); add("STRING", source.slice(start + 1, current - 1).replace(/\\"/g, '"').replace(/\\n/g, "\n")); continue;
    }
    const single: Record<string, TokenType> = {
      "+":"PLUS","-":"MINUS","*":"STAR","/":"SLASH","%":"PERCENT","(":"LEFT_PAREN",")":"RIGHT_PAREN",
      "{":"LEFT_BRACE","}":"RIGHT_BRACE",";":"SEMICOLON"
    };
    if (single[c]) { add(single[c]); continue; }
    if (c === "=") { add(match("=") ? "EQUAL_EQUAL" : "EQUAL"); continue; }
    if (c === "!") { if (match("=")) add("BANG_EQUAL"); else add("NOT"); continue; }
    if (c === ">") { add(match("=") ? "GREATER_EQUAL" : "GREATER"); continue; }
    if (c === "<") { add(match("=") ? "LESS_EQUAL" : "LESS"); continue; }
    diagnostics.push({ message: `Unexpected character '${c}'.`, line: startLine, column: startColumn, endColumn: column, suggestion: "Remove this character or replace it with a supported operator.", severity: "error" });
  }
  const p: Position = { line, column, offset: current };
  tokens.push({ type: "EOF", lexeme: "", span: { start: p, end: p } });
  return { tokens, diagnostics };
}