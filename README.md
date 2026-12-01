# MiniLang Studio

MiniLang Studio is a browser-based mini-language compiler playground built with React and TypeScript. It demonstrates lexical analysis, recursive-descent parsing, AST construction, JavaScript code generation, safe AST interpretation, and interactive AST exploration.

## Features
- Custom MiniLang syntax with `LET`, `PRINT`, `IF`, `ELSE`, `WHILE`, booleans, comments and arithmetic/logical/comparison operators.
- Lexer with token types and source locations.
- Recursive-descent parser with expression precedence and error recovery.
- Abstract Syntax Tree visualized with React Flow.
- JavaScript code generation.
- Safe AST interpreter (does not use `eval` or execute generated source).
- Runtime output, variable environment and execution trace.
- Human-readable diagnostics with line/column and fix suggestions.
- Monaco editor, starter examples and downloadable `.mini` source.

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Build
```bash
npm run build
npm run preview
```

## MiniLang quick reference
```text
# Comment
LET score = 42
PRINT score

IF (score >= 40) {
  PRINT "passed"
} ELSE {
  PRINT "try again"
}

WHILE (score > 40) {
  LET score = score - 1
}
```

Supported operators: `+ - * / %`, `== != > >= < <=`, `AND OR NOT`.
Parentheses can group expressions. Braces delimit blocks. Semicolons are optional.

## Compiler pipeline
Source → Lexer → Tokens → Recursive-descent Parser → AST → JavaScript Generator / AST Interpreter.

## Safety note
The generated JavaScript is displayed for learning. Execution is performed by a restricted interpreter over the AST, not by evaluating arbitrary generated JavaScript.
