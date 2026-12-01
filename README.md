# MiniLang Studio

**An interactive mini-language compiler and visual programming environment.**

MiniLang Studio is a browser-based compiler playground designed to demonstrate how programming languages work internally. It allows users to write code in a custom mini-language, analyze its syntax, visualize its Abstract Syntax Tree (AST), generate JavaScript, and execute valid programs through an interactive interface.

## Overview

MiniLang Studio provides a visual environment for exploring the compiler pipeline, from source code analysis to program execution.

It combines compiler fundamentals with an interactive development interface, making it easier to understand how source code is transformed and processed.

## Features

- **Code Editor:** Write and edit MiniLang programs in an interactive code editor.
- **Lexical Analysis:** Tokenizes source code into meaningful components.
- **Syntax Analysis:** Parses tokens and validates program structure.
- **AST Visualization:** Generates and visually represents the Abstract Syntax Tree.
- **JavaScript Code Generation:** Converts valid MiniLang programs into JavaScript.
- **Program Execution:** Executes compiled programs and displays their output.
- **Syntax Diagnostics:** Identifies syntax errors and provides error information.
- **Token Inspector:** Explore the tokens generated during lexical analysis.
- **Execution Trace:** Follow the program's execution process.
- **Interactive Interface:** Explore different stages of the compiler through a unified dashboard.

## Compiler Pipeline

MiniLang Studio follows a simplified compiler workflow:

1. **Source Code:** The user writes a program in MiniLang.
2. **Lexical Analysis:** The lexer converts source code into tokens.
3. **Syntax Analysis:** The parser checks the token sequence and constructs an AST.
4. **AST Generation:** The program structure is represented as an Abstract Syntax Tree.
5. **Code Generation:** The AST is converted into JavaScript.
6. **Execution:** Valid generated programs are executed and their output is displayed.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | User interface development |
| TypeScript | Application logic and type safety |
| Vite | Development server and build tool |
| Monaco Editor | Interactive code editing |
| React Flow | AST visualization |
| Lucide React | Interface icons |
| CSS | Styling and layout |

## Project Structure

```text
MiniLang-Studio/
│
├── public/
│
├── src/
│   ├── compiler/
│   │   ├── engine.ts
│   │   ├── astGraph.ts
│   │   └── ...
│   │
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
│
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

## Installation and Setup

Follow these steps to run MiniLang Studio locally.

### 1. Clone the repository

```bash
git clone https://github.com/Vero1410/MiniLang-Studio.git
```

### 2. Navigate to the project directory

```bash
cd MiniLang-Studio
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open in your browser

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## Learning Objectives

This project explores fundamental concepts of compiler design and programming language implementation, including:

- Lexical analysis and tokenization
- Recursive-descent parsing
- Abstract Syntax Trees
- Syntax validation and diagnostics
- Code generation
- Program execution

## Future Enhancements

- Expand the MiniLang syntax and supported language constructs.
- Improve error recovery and diagnostic messages.
- Add more execution and debugging tools.
- Extend AST visualization and interaction.
- Introduce additional compiler optimization techniques.

## Author

**Veronika S.**

GitHub: [@Vero1410](https://github.com/Vero1410)

---

*MiniLang Studio — Explore code. Understand compilers. Visualize execution.*
