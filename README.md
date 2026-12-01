# 🚀 MiniLang Studio

### 💻 An Interactive Mini-Language Compiler & Visual Programming Environment

MiniLang Studio is a browser-based compiler playground that demonstrates how programming languages work internally. Write code in a custom mini-language, analyze its syntax, explore its Abstract Syntax Tree (AST), generate JavaScript, and execute valid programs through an interactive interface.

---

## 🌟 Overview

MiniLang Studio provides an interactive environment for exploring the compiler pipeline, from source code analysis to program execution.

It combines fundamental compiler concepts with a modern development interface, making it easier to understand how source code is transformed and processed.

## ✨ Features

- **Interactive Code Editor** – Write and edit MiniLang programs.
- **Lexical Analysis** – Convert source code into meaningful tokens.
- **Syntax Analysis** – Validate program structure through parsing.
- **AST Visualization** – Generate and visually explore the Abstract Syntax Tree.
- **JavaScript Code Generation** – Transform valid MiniLang programs into JavaScript.
- **Program Execution** – Execute compiled programs and view their output.
- **Syntax Diagnostics** – Detect syntax errors and display useful error information.
- **Token Inspector** – Explore tokens generated during lexical analysis.
- **Execution Trace** – Follow the program's execution process.
- **Interactive Dashboard** – Explore compiler stages through a unified interface.

## 🔄 Compiler Pipeline

MiniLang Studio follows a simplified compiler workflow:

1. 📝 **Source Code** – Write a program using MiniLang.
2. 🔤 **Lexical Analysis** – Convert source code into tokens.
3. 🔍 **Syntax Analysis** – Parse tokens and validate program structure.
4. 🌳 **AST Generation** – Build an Abstract Syntax Tree representing the program.
5. ⚙️ **Code Generation** – Convert the AST into JavaScript.
6. ▶️ **Execution** – Execute valid generated programs and display the output.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| ⚛️ React | User interface development |
| 🔷 TypeScript | Application logic and type safety |
| ⚡ Vite | Development server and build tool |
| 💻 Monaco Editor | Interactive code editing |
| 🌳 React Flow | AST visualization |
| 🎯 Lucide React | Interface icons |
| 🎨 CSS | Styling and layout |

## 📁 Project Structure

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

## ⚙️ Installation & Setup

Follow these steps to run MiniLang Studio locally.

### 1️⃣ Clone the repository

```bash
git clone https://github.com/Vero1410/MiniLang-Studio.git
```

### 2️⃣ Navigate to the project directory

```bash
cd MiniLang-Studio
```

### 3️⃣ Install dependencies

```bash
npm install
```

### 4️⃣ Start the development server

```bash
npm run dev
```

### 5️⃣ Open in your browser 🌐

Visit the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## 🎓 Learning Objectives

This project explores fundamental concepts of compiler design and programming language implementation:

- Lexical Analysis and Tokenization
- Recursive-Descent Parsing
- Abstract Syntax Trees
- Syntax Validation and Diagnostics
- Code Generation
- Program Execution

## 🔮 Future Enhancements

- Expand MiniLang syntax and supported language constructs.
- Improve error recovery and diagnostic messages.
- Add advanced execution and debugging tools.
- Extend AST visualization and interaction.
- Introduce additional compiler optimization techniques.

## 👩‍💻 Author

**Veronika S.**

🔗 GitHub: [@Vero1410](https://github.com/Vero1410)

---

<div align="center">



⭐ If you find this project interesting, consider giving it a star!

</div>
