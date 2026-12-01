import type { Edge, Node } from "@xyflow/react";
import type { Expr, Stmt } from "./types";
type AstNode = { id:string; label:string; detail:string; children:AstNode[]; category:string };
function exprNode(e: Expr, id: string): AstNode {
  switch(e.kind) {
    case "Literal": return {id,label:"Literal",detail:String(e.value),category:"literal",children:[]};
    case "Variable": return {id,label:"Identifier",detail:e.name,category:"identifier",children:[]};
    case "Unary": return {id,label:"UnaryExpression",detail:e.operator,category:"operator",children:[exprNode(e.right,id+"-0")]};
    case "Binary": return {id,label:"BinaryExpression",detail:e.operator,category:"operator",children:[exprNode(e.left,id+"-0"),exprNode(e.right,id+"-1")]};
  }
}
function stmtNode(s: Stmt,id:string): AstNode {
  switch(s.kind) {
    case "Let": return {id,label:"VariableDeclaration",detail:s.name,category:"statement",children:[exprNode(s.initializer,id+"-0")]};
    case "Print": return {id,label:"PrintStatement",detail:"PRINT",category:"statement",children:[exprNode(s.expression,id+"-0")]};
    case "Expression": return {id,label:"ExpressionStatement",detail:"",category:"statement",children:[exprNode(s.expression,id+"-0")]};
    case "Block": return {id,label:"BlockStatement",detail:`${s.statements.length} statements`,category:"statement",children:s.statements.map((x,i)=>stmtNode(x,id+"-"+i))};
    case "If": return {id,label:"IfStatement",detail:"IF",category:"control",children:[exprNode(s.condition,id+"-0"),stmtNode(s.thenBranch,id+"-1"),...(s.elseBranch?[stmtNode(s.elseBranch,id+"-2")]:[])]};
    case "While": return {id,label:"WhileStatement",detail:"WHILE",category:"control",children:[exprNode(s.condition,id+"-0"),stmtNode(s.body,id+"-1")]};
  }
}
export function buildAstGraph(ast: Stmt[]): {nodes:Node[];edges:Edge[]} {
  const roots:AstNode={id:"root",label:"Program",detail:`${ast.length} statements`,category:"root",children:ast.map((s,i)=>stmtNode(s,`s${i}`))};
  const nodes:Node[]=[]; const edges:Edge[]=[];
  const walk=(n:AstNode,depth:number,index:number,parent?:string)=>{
    const x=depth*250, y=index*112;
    nodes.push({id:n.id,position:{x,y},data:{label:n.label,detail:n.detail,category:n.category},type:"ast"});
    if(parent) edges.push({id:`${parent}-${n.id}`,source:parent,target:n.id,type:"smoothstep",animated:false});
    n.children.forEach((c,i)=>walk(c,depth+1,i,n.id));
  };
  walk(roots,0,0);
  // Re-layout by depth with stable vertical spacing to keep sibling nodes readable.
  const levels=new Map<number,Node[]>();
  nodes.forEach(n=>{const d=Math.round(n.position.x/250);const arr=levels.get(d)??[];arr.push(n);levels.set(d,arr);});
  levels.forEach((arr)=>arr.forEach((n,i)=>{n.position={x:n.position.x,y:i*112};}));
  return {nodes,edges};
}