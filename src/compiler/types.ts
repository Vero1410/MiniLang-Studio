export type Position = { line: number; column: number; offset: number };
export type Span = { start: Position; end: Position };
export type TokenType =
  | "NUMBER" | "STRING" | "IDENTIFIER" | "LET" | "PRINT" | "IF" | "ELSE" | "WHILE"
  | "TRUE" | "FALSE" | "AND" | "OR" | "NOT"
  | "PLUS" | "MINUS" | "STAR" | "SLASH" | "PERCENT"
  | "EQUAL" | "EQUAL_EQUAL" | "BANG_EQUAL" | "GREATER" | "GREATER_EQUAL"
  | "LESS" | "LESS_EQUAL" | "LEFT_PAREN" | "RIGHT_PAREN" | "LEFT_BRACE"
  | "RIGHT_BRACE" | "SEMICOLON" | "EOF";
export type Token = { type: TokenType; lexeme: string; literal?: string | number | boolean; span: Span };
export type Diagnostic = { message: string; line: number; column: number; endColumn: number; suggestion?: string; severity: "error" | "warning" };
export type Expr =
  | { kind: "Literal"; value: number | string | boolean; span: Span }
  | { kind: "Variable"; name: string; span: Span }
  | { kind: "Unary"; operator: string; right: Expr; span: Span }
  | { kind: "Binary"; left: Expr; operator: string; right: Expr; span: Span };
export type Stmt =
  | { kind: "Let"; name: string; initializer: Expr; span: Span }
  | { kind: "Print"; expression: Expr; span: Span }
  | { kind: "Expression"; expression: Expr; span: Span }
  | { kind: "Block"; statements: Stmt[]; span: Span }
  | { kind: "If"; condition: Expr; thenBranch: Stmt; elseBranch?: Stmt; span: Span }
  | { kind: "While"; condition: Expr; body: Stmt; span: Span };
export type CompileResult = { tokens: Token[]; ast: Stmt[]; diagnostics: Diagnostic[]; generatedCode: string };