import type { Diagnostic, Expr, Span, Stmt, Token, TokenType } from "./types";

export class ParseError extends Error {
  constructor(public token: Token, message: string, public suggestion?: string) { super(message); }
}
export function parse(tokens: Token[]): { ast: Stmt[]; diagnostics: Diagnostic[] } {
  let current = 0;
  const diagnostics: Diagnostic[] = [];
  const peek = () => tokens[current];
  const previous = () => tokens[current - 1];
  const check = (type: TokenType) => peek().type === type;
  const advance = () => { if (!check("EOF")) current++; return previous(); };
  const match = (...types: TokenType[]) => { for (const t of types) if (check(t)) { advance(); return true; } return false; };
  const consume = (type: TokenType, message: string, suggestion?: string) => {
    if (check(type)) return advance();
    throw new ParseError(peek(), message, suggestion);
  };
  const join = (a: Span, b: Span): Span => ({ start: a.start, end: b.end });
  const synchronize = () => {
    if (!check("EOF")) advance();
    while (!check("EOF")) {
      if (previous().type === "SEMICOLON" || ["LET","PRINT","IF","WHILE","RIGHT_BRACE"].includes(peek().type)) return;
      advance();
    }
  };
  const expression = (): Expr => or();
  const or = (): Expr => { let e = and(); while (match("OR")) { const op = previous(); const r = and(); e = { kind:"Binary", left:e, operator:op.lexeme, right:r, span:join(e.span,r.span) }; } return e; };
  const and = (): Expr => { let e = equality(); while (match("AND")) { const op = previous(); const r = equality(); e = { kind:"Binary", left:e, operator:op.lexeme, right:r, span:join(e.span,r.span) }; } return e; };
  const equality = (): Expr => { let e = comparison(); while (match("EQUAL_EQUAL","BANG_EQUAL")) { const op = previous(); const r = comparison(); e = { kind:"Binary", left:e, operator:op.lexeme, right:r, span:join(e.span,r.span) }; } return e; };
  const comparison = (): Expr => { let e = term(); while (match("GREATER","GREATER_EQUAL","LESS","LESS_EQUAL")) { const op = previous(); const r = term(); e = { kind:"Binary", left:e, operator:op.lexeme, right:r, span:join(e.span,r.span) }; } return e; };
  const term = (): Expr => { let e = factor(); while (match("PLUS","MINUS")) { const op = previous(); const r = factor(); e = { kind:"Binary", left:e, operator:op.lexeme, right:r, span:join(e.span,r.span) }; } return e; };
  const factor = (): Expr => { let e = unary(); while (match("STAR","SLASH","PERCENT")) { const op = previous(); const r = unary(); e = { kind:"Binary", left:e, operator:op.lexeme, right:r, span:join(e.span,r.span) }; } return e; };
  const unary = (): Expr => { if (match("NOT","MINUS")) { const op = previous(), r = unary(); return { kind:"Unary", operator:op.lexeme, right:r, span:join(op.span,r.span) }; } return primary(); };
  const primary = (): Expr => {
    if (match("NUMBER","STRING","TRUE","FALSE")) return { kind:"Literal", value: previous().literal as number|string|boolean, span: previous().span };
    if (match("IDENTIFIER")) return { kind:"Variable", name: previous().lexeme, span: previous().span };
    if (match("LEFT_PAREN")) { const start = previous(); const e = expression(); const end = consume("RIGHT_PAREN","Expected ')' after expression.","Add a closing ')' to complete this expression."); return { ...e, span:join(start.span,end.span) }; }
    throw new ParseError(peek(), "Expected an expression.", "Try a number, string, true, false, variable, or parenthesized expression.");
  };
  const statement = (): Stmt => {
    if (match("LET")) {
      const start = previous(), name = consume("IDENTIFIER","Expected a variable name after LET.","Example: LET score = 42");
      consume("EQUAL","Expected '=' after variable name.","Use '=' for assignment; '==' is for comparison.");
      const init = expression(); const end = match("SEMICOLON") ? previous() : { span:init.span };
      return { kind:"Let", name:name.lexeme, initializer:init, span:join(start.span,end.span) };
    }
    if (match("PRINT")) {
      const start = previous(), expr = expression(); const end = match("SEMICOLON") ? previous() : { span:expr.span };
      return { kind:"Print", expression:expr, span:join(start.span,end.span) };
    }
    if (match("IF")) {
      const start = previous(); consume("LEFT_PAREN","Expected '(' after IF.","Write IF (condition) { ... }.");
      const condition = expression(); consume("RIGHT_PAREN","Expected ')' after condition.","Close the IF condition with ')'.");
      const thenBranch = statement();
      let elseBranch: Stmt | undefined;
      if (match("ELSE")) elseBranch = statement();
      return { kind:"If", condition, thenBranch, elseBranch, span:join(start.span,(elseBranch ?? thenBranch).span) };
    }
    if (match("WHILE")) {
      const start = previous(); consume("LEFT_PAREN","Expected '(' after WHILE.","Write WHILE (condition) { ... }.");
      const condition = expression(); consume("RIGHT_PAREN","Expected ')' after condition.","Close the WHILE condition with ')'.");
      const body = statement(); return { kind:"While", condition, body, span:join(start.span,body.span) };
    }
    if (match("LEFT_BRACE")) {
      const start = previous(), statements: Stmt[] = [];
      while (!check("RIGHT_BRACE") && !check("EOF")) { try { statements.push(statement()); } catch (e) { if (e instanceof ParseError) { diagnostics.push(toDiagnostic(e)); synchronize(); } else throw e; } }
      const end = consume("RIGHT_BRACE","Expected '}' after block.","Add a closing '}' to finish this block.");
      return { kind:"Block", statements, span:join(start.span,end.span) };
    }
    const expr = expression(); const end = match("SEMICOLON") ? previous() : { span:expr.span };
    return { kind:"Expression", expression:expr, span:join(expr.span,end.span) };
  };
  const toDiagnostic = (e: ParseError): Diagnostic => ({ message:e.message, line:e.token.span.start.line, column:e.token.span.start.column, endColumn:Math.max(e.token.span.end.column,e.token.span.start.column+1), suggestion:e.suggestion, severity:"error" });
  const ast: Stmt[] = [];
  while (!check("EOF")) { try { ast.push(statement()); } catch (e) { if (e instanceof ParseError) { diagnostics.push(toDiagnostic(e)); synchronize(); } else throw e; } }
  return { ast, diagnostics };
}