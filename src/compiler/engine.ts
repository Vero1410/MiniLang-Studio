import { tokenize } from "./lexer";
import { parse } from "./parser";
import type { CompileResult, Expr, Stmt } from "./types";

export function compile(source: string): CompileResult {
  const lexed = tokenize(source);
  const parsed = parse(lexed.tokens);
  const diagnostics = [...lexed.diagnostics, ...parsed.diagnostics];
  return { tokens:lexed.tokens, ast:parsed.ast, diagnostics, generatedCode: diagnostics.some(d=>d.severity==="error") ? "" : generateJavaScript(parsed.ast) };
}
function jsExpr(e: Expr): string {
  switch(e.kind) {
    case "Literal": return typeof e.value === "string" ? JSON.stringify(e.value) : String(e.value);
    case "Variable": return e.name;
    case "Unary": return `(${e.operator === "NOT" ? "!" : e.operator}${jsExpr(e.right)})`;
    case "Binary": return `(${jsExpr(e.left)} ${({AND:"&&",OR:"||"} as Record<string,string>)[e.operator] ?? e.operator} ${jsExpr(e.right)})`;
  }
}
export function generateJavaScript(stmts: Stmt[], depth=0): string {
  const pad = "  ".repeat(depth);
  return stmts.map(s => {
    switch(s.kind) {
      case "Let": return `${pad}let ${s.name} = ${jsExpr(s.initializer)};`;
      case "Print": return `${pad}console.log(${jsExpr(s.expression)});`;
      case "Expression": return `${pad}${jsExpr(s.expression)};`;
      case "Block": return `${pad}{\n${generateJavaScript(s.statements,depth+1)}\n${pad}}`;
      case "If": return `${pad}if (${jsExpr(s.condition)}) ${generateJavaScript([s.thenBranch],depth)}${s.elseBranch ? ` else ${generateJavaScript([s.elseBranch],depth)}` : ""}`;
      case "While": return `${pad}while (${jsExpr(s.condition)}) ${generateJavaScript([s.body],depth)}`;
    }
  }).join("\n");
}
type Value = number | string | boolean;
export function execute(ast: Stmt[]): { output: string[]; variables: Record<string,Value>; trace: string[] } {
  const env: Record<string,Value> = {}, output: string[] = [], trace: string[] = [];
  let steps = 0;
  const evalExpr = (e: Expr): Value => {
    if (++steps > 10000) throw new Error("Execution stopped: step limit (10,000) reached.");
    switch(e.kind) {
      case "Literal": return e.value;
      case "Variable": if (!(e.name in env)) throw new Error(`Undefined variable '${e.name}' at line ${e.span.start.line}.`); return env[e.name];
      case "Unary": { const v=evalExpr(e.right); if(e.operator==="NOT") return !truthy(v); if(typeof v!=="number") throw new Error("Unary '-' requires a number."); return -v; }
      case "Binary": {
        const a=evalExpr(e.left);
        if(e.operator==="AND") return truthy(a) && truthy(evalExpr(e.right));
        if(e.operator==="OR") return truthy(a) || truthy(evalExpr(e.right));
        const b=evalExpr(e.right);
        switch(e.operator) {
          case "+": if(typeof a==="string" || typeof b==="string") return String(a)+String(b); return numeric(a)+numeric(b);
          case "-": return numeric(a)-numeric(b); case "*": return numeric(a)*numeric(b);
          case "/": if(numeric(b)===0) throw new Error("Division by zero."); return numeric(a)/numeric(b);
          case "%": if(numeric(b)===0) throw new Error("Modulo by zero."); return numeric(a)%numeric(b);
          case "==": return a===b; case "!=": return a!==b;
          case ">": return numeric(a)>numeric(b); case ">=": return numeric(a)>=numeric(b);
          case "<": return numeric(a)<numeric(b); case "<=": return numeric(a)<=numeric(b);
        }
      }
    }
    return false;
  };
  const numeric = (v: Value) => { if(typeof v!=="number") throw new Error("This operator requires numeric values."); return v; };
  const truthy = (v: Value) => v !== false && v !== 0 && v !== "";
  const run = (s: Stmt): void => {
    if (++steps > 10000) throw new Error("Execution stopped: step limit (10,000) reached.");
    switch(s.kind) {
      case "Let": env[s.name]=evalExpr(s.initializer); trace.push(`SET ${s.name} = ${String(env[s.name])}`); break;
      case "Print": { const v=evalExpr(s.expression); output.push(String(v)); trace.push(`PRINT ${String(v)}`); break; }
      case "Expression": evalExpr(s.expression); trace.push("EVALUATE expression"); break;
      case "Block": s.statements.forEach(run); break;
      case "If": { const ok=truthy(evalExpr(s.condition)); trace.push(`IF → ${ok ? "true" : "false"}`); if(ok) run(s.thenBranch); else if(s.elseBranch) run(s.elseBranch); break; }
      case "While": { let guard=0; while(truthy(evalExpr(s.condition))) { if(++guard>1000) throw new Error("Loop stopped: maximum 1,000 iterations reached."); run(s.body); } trace.push("WHILE → completed"); break; }
    }
  };
  ast.forEach(run);
  return { output, variables:env, trace };
}