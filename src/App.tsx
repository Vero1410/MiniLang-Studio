import { useMemo, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import {ReactFlow, Background, Controls, MiniMap} from "@xyflow/react";
import { Activity, Braces, Check, ChevronDown, CircleHelp, Code2, Command, Copy, Cpu, Download, FileCode2, GitBranch, Play, RotateCcw, ShieldCheck, Sparkles, Terminal, WandSparkles, X, Zap } from "lucide-react";
import { compile, execute } from "./compiler/engine";
import { buildAstGraph } from "./compiler/astGraph";
import type { Token } from "./compiler/types";

const starter = `# Welcome to MiniLang Studio
# A tiny language with real compiler stages.

LET name = "MiniLang"
LET base = 12
LET multiplier = 3
LET total = base * multiplier

PRINT "Hello, " + name
PRINT "Calculated total:"
PRINT total

IF (total >= 30) {
  PRINT "Compiler pipeline: online"
} ELSE {
  PRINT "Keep experimenting!"
}

LET countdown = 3
WHILE (countdown > 0) {
  PRINT countdown
  LET countdown = countdown - 1
}
PRINT "Done."`;

const examples = [
  {name:"Getting started",code:starter},
  {name:"Expressions",code:`LET width = 8\nLET height = 5\nLET area = width * height\nLET perimeter = 2 * (width + height)\nPRINT "Area:"\nPRINT area\nPRINT "Perimeter:"\nPRINT perimeter`},
  {name:"Conditionals",code:`LET score = 87\nIF (score >= 90) {\n  PRINT "Grade A"\n} ELSE {\n  IF (score >= 75) {\n    PRINT "Grade B"\n  } ELSE {\n    PRINT "Keep practicing"\n  }\n}`},
  {name:"Loops",code:`LET n = 1\nLET sum = 0\nWHILE (n <= 5) {\n  LET sum = sum + n\n  PRINT sum\n  LET n = n + 1\n}\nPRINT "Final sum:"\nPRINT sum`},
  {name:"Logic",code:`LET temperature = 24\nLET sunny = TRUE\nIF (temperature > 20 AND sunny) {\n  PRINT "Perfect day outside"\n} ELSE {\n  PRINT "Maybe stay in"\n}`}
];

type Tab = "ast"|"tokens"|"trace";
type AstNodeData = {label:string;detail:string;category:string};
function AstCard({data}:{data:AstNodeData}) {
  return <div className={`ast-card ast-${data.category}`}>
    <div className="ast-card-top"><span className="ast-dot"/><span>{data.label}</span></div>
    {data.detail && <div className="ast-detail">{data.detail}</div>}
  </div>;
}
const nodeTypes = {ast:AstCard};
function App() {
  const [source,setSource]=useState(starter);
  const [tab,setTab]=useState<Tab>("ast");
  const [activeExample,setActiveExample]=useState("Getting started");
  const [runState,setRunState]=useState<{output:string[];variables:Record<string,number|string|boolean>;trace:string[]}|null>(null);
  const [runtimeError,setRuntimeError]=useState("");
  const [selectedToken,setSelectedToken]=useState<Token|null>(null);
  const [copied,setCopied]=useState(false);
  const result=useMemo(()=>compile(source),[source]);
  const graph=useMemo(()=>buildAstGraph(result.ast),[result.ast]);
  const errorCount=result.diagnostics.length;
  const valid=errorCount===0;
  const run=()=>{
    if(!valid){setRunState(null);setRuntimeError("Fix compiler diagnostics before running this program.");return;}
    try { setRunState(execute(result.ast)); setRuntimeError(""); }
    catch(e){setRunState(null);setRuntimeError(e instanceof Error?e.message:"Runtime error.");}
  };
  const editorMount:OnMount=(editor,monaco)=>{
    monaco.editor.defineTheme("minilang-dark",{base:"vs-dark",inherit:true,rules:[
      {token:"keyword",foreground:"B69CFF",fontStyle:"bold"},{token:"number",foreground:"F6B96B"},
      {token:"string",foreground:"8BD8B5"},{token:"comment",foreground:"68758B",fontStyle:"italic"}
    ],colors:{"editor.background":"#0B101B","editorLineNumber.foreground":"#465269","editorLineNumber.activeForeground":"#A9B7CE","editorCursor.foreground":"#A78BFA","editor.selectionBackground":"#5B4B8A55","editor.lineHighlightBackground":"#FFFFFF06"}});
    monaco.languages.register({id:"minilang"});
    monaco.languages.setMonarchTokensProvider("minilang",{tokenizer:{root:[
      [/#.*$/,"comment"],[/\b(LET|PRINT|IF|ELSE|WHILE|AND|OR|NOT|TRUE|FALSE)\b/,"keyword"],
      [/"([^"\\]|\\.)*$/,"string.invalid"],[/"([^"\\]|\\.)*"/,"string"],
      [/\b\d+(\.\d+)?\b/,"number"],[/[a-zA-Z_]\w*/,"identifier"],
      [/[{}()\[\]]/,"@brackets"],[/[=><!+\-*\/%]+/,"operator"]
    ]}});
    monaco.editor.setModelLanguage(editor.getModel()!,"minilang");
  };
  const loadExample=(name:string,code:string)=>{setSource(code);setActiveExample(name);setRunState(null);setRuntimeError("");};
  const copyCode=async()=>{await navigator.clipboard.writeText(result.generatedCode);setCopied(true);window.setTimeout(()=>setCopied(false),1400);};
  const downloadCode=()=>{const blob=new Blob([source],{type:"text/plain"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="program.mini";a.click();URL.revokeObjectURL(url);};
  const tokenColor=(type:string)=>["LET","PRINT","IF","ELSE","WHILE","TRUE","FALSE","AND","OR","NOT"].includes(type)?"purple":type==="NUMBER"?"orange":type==="STRING"?"green":type==="IDENTIFIER"?"blue":"muted";
  return <div className="app-shell">
    <header className="topbar">
      <div className="brand"><div className="brand-mark"><Braces size={19}/></div><div><div className="brand-name">minilang<span>.studio</span></div><div className="brand-sub">COMPILER PLAYGROUND</div></div></div>
      <div className="top-center"><span className="live-indicator"/> LOCAL COMPILER <span className="top-divider"/> <span className="version">v1.0.0</span></div>
      <div className="top-actions"><button className="icon-button" title="Download source" onClick={downloadCode}><Download size={16}/></button><button className="help-button" title="Language guide" onClick={()=>alert("MiniLang syntax: LET name = expression; PRINT expression; IF (condition) { ... } ELSE { ... }; WHILE (condition) { ... }. Operators: + - * / % == != > >= < <= AND OR NOT. Comments start with #.")}><CircleHelp size={16}/><span>Guide</span></button><div className="avatar">V</div></div>
    </header>
    <main className="workspace">
      <section className="editor-panel panel">
        <div className="panel-heading"><div className="heading-left"><div className="panel-icon purple"><Code2 size={15}/></div><div><div className="panel-title">Source editor</div><div className="panel-subtitle">Write your MiniLang program</div></div></div><div className="heading-right"><span className="file-pill"><FileCode2 size={12}/> main.mini</span><button className="icon-button small" onClick={()=>loadExample("Getting started",starter)} title="Reset editor"><RotateCcw size={14}/></button></div></div>
        <div className="editor-toolbar"><div className="example-select"><span className="toolbar-label">EXAMPLE</span><select value={activeExample} onChange={e=>{const ex=examples.find(x=>x.name===e.target.value);if(ex)loadExample(ex.name,ex.code);}}>{examples.map(e=><option key={e.name}>{e.name}</option>)}</select><ChevronDown size={13}/></div><span className="editor-language">MINILANG <span className="language-dot"/></span></div>
        <div className="editor-wrap"><Editor height="100%" defaultLanguage="minilang" theme="minilang-dark" value={source} onChange={v=>{setSource(v??"");setRunState(null);setRuntimeError("");}} onMount={editorMount} options={{fontFamily:"'DM Mono', monospace",fontSize:13.5,lineHeight:23,minimap:{enabled:false},scrollBeyondLastLine:false,automaticLayout:true,tabSize:2,wordWrap:"on",padding:{top:18,bottom:18},glyphMargin:false,folding:true,renderLineHighlight:"line",overviewRulerBorder:false,hideCursorInOverviewRuler:true,bracketPairColorization:{enabled:true},smoothScrolling:true}}/></div>
        <div className="editor-footer"><span><span className="footer-dot"/> {source.split("\n").length} lines</span><span>UTF-8</span><span>Spaces: 2</span><span className="footer-spacer"/><span className={valid?"success-text":"error-text"}>{valid?<><Check size={12}/> Syntax valid</>:<><X size={12}/> {errorCount} issue{errorCount===1?"":"s"}</>}</span></div>
      </section>
      <section className="right-panel">
        <div className="visual-panel panel">
          <div className="panel-heading"><div className="heading-left"><div className="panel-icon cyan"><GitBranch size={15}/></div><div><div className="panel-title">Compiler explorer</div><div className="panel-subtitle">Visualize your program structure</div></div></div><div className="heading-right"><span className="stage-badge"><span/> AST VIEW</span></div></div>
          <div className="tabs"><button className={tab==="ast"?"tab active": "tab"} onClick={()=>setTab("ast")}><GitBranch size={14}/> AST tree <span className="tab-count">{graph.nodes.length}</span></button><button className={tab==="tokens"?"tab active":"tab"} onClick={()=>setTab("tokens")}><Braces size={14}/> Tokens <span className="tab-count">{result.tokens.length-1}</span></button><button className={tab==="trace"?"tab active":"tab"} onClick={()=>setTab("trace")}><Activity size={14}/> Execution trace</button></div>
          <div className="visual-content">
            {tab==="ast" && (result.ast.length===0?<div className="empty-state"><GitBranch size={30}/><b>AST will appear here</b><span>Write a valid MiniLang statement to build the syntax tree.</span></div>:<ReactFlow nodes={graph.nodes} edges={graph.edges} nodeTypes={nodeTypes} fitView fitViewOptions={{padding:0.2}} nodesDraggable nodesConnectable={false} elementsSelectable proOptions={{hideAttribution:true}}><Background color="#263248" gap={24} size={1}/><Controls showInteractive={false}/><MiniMap pannable zoomable nodeColor={n=>({root:"#A78BFA",statement:"#4D8CFF",operator:"#26C6DA",literal:"#43B88A",identifier:"#D6A65D",control:"#E18BBA"}[(n.data as AstNodeData).category]??"#718096")}/></ReactFlow>)}
            {tab==="tokens" && <div className="token-view"><div className="token-summary"><span>{result.tokens.length-1} TOKENS GENERATED</span><span>CLICK A TOKEN TO INSPECT</span></div><div className="token-grid">{result.tokens.filter(t=>t.type!=="EOF").map((t,i)=><button key={i} className={`token-chip ${tokenColor(t.type)} ${selectedToken===t?"selected":""}`} onClick={()=>setSelectedToken(t)}><span>{t.type}</span><b>{t.lexeme}</b></button>)}</div>{selectedToken&&<div className="token-inspector"><div className="inspector-title">TOKEN INSPECTOR <button onClick={()=>setSelectedToken(null)}><X size={13}/></button></div><div className="inspector-grid"><span>Type</span><b>{selectedToken.type}</b><span>Lexeme</span><b>{selectedToken.lexeme||"—"}</b><span>Line / column</span><b>{selectedToken.span.start.line} : {selectedToken.span.start.column}</b><span>Literal value</span><b>{String(selectedToken.literal??"—")}</b></div></div>}</div>}
            {tab==="trace" && <div className="trace-view">{!runState?<div className="empty-state"><Activity size={28}/><b>No execution trace yet</b><span>Run a valid program to inspect each executed operation.</span></div>:runState.trace.length===0?<div className="empty-state">No operations to trace.</div>:runState.trace.map((line,i)=><div className="trace-row" key={i}><span>{String(i+1).padStart(2,"0")}</span><code>{line}</code><Check size={13}/></div>)}</div>}
          </div>
          <div className="visual-footer"><span><span className="footer-dot"/> {result.ast.length} top-level statements</span><span>{graph.nodes.length} AST nodes</span><span className="footer-spacer"/><span>DRAG TO EXPLORE · SCROLL TO ZOOM</span></div>
        </div>
        <div className="bottom-grid">
          <section className="output-panel panel">
            <div className="panel-heading compact"><div className="heading-left"><div className="panel-icon green"><Terminal size={15}/></div><div><div className="panel-title">Console output</div><div className="panel-subtitle">Program execution result</div></div></div><span className="console-status">{runState?"COMPLETED":"READY"}</span></div>
            <div className="console-body">{runtimeError?<div className="runtime-error"><X size={14}/>{runtimeError}</div>:runState?<>{runState.output.length?runState.output.map((line,i)=><div className="console-line" key={i}><span>{String(i+1).padStart(2,"0")}</span><code>{line}</code></div>):<div className="console-placeholder">Program executed with no printed output.</div>}<div className="console-success"><Check size={12}/> Process finished successfully</div></>:<div className="console-placeholder"><Terminal size={17}/> Output will appear here after execution.</div>}</div>
          </section>
          <section className="codegen-panel panel">
            <div className="panel-heading compact"><div className="heading-left"><div className="panel-icon orange"><Cpu size={15}/></div><div><div className="panel-title">Generated JavaScript</div><div className="panel-subtitle">Compiler output</div></div></div><button className="copy-button" onClick={copyCode} disabled={!result.generatedCode}>{copied?<Check size={13}/>:<Copy size={13}/>} {copied?"Copied":"Copy"}</button></div>
            <pre className="generated-code">{result.generatedCode?<code>{result.generatedCode}</code>:<span className="muted-code">{valid?"Generated code will appear here.":"Resolve syntax errors to generate code."}</span>}</pre>
          </section>
        </div>
      </section>
    </main>
    <section className="diagnostics panel">
      <div className="diagnostics-head"><div className="heading-left"><div className={`panel-icon ${valid?"green":"red"}`}><ShieldCheck size={15}/></div><div><div className="panel-title">Diagnostics</div><div className="panel-subtitle">Compiler feedback and suggested fixes</div></div></div><span className={`diagnostic-count ${valid?"ok":"bad"}`}>{valid?"0 ERRORS":`${errorCount} ISSUE${errorCount===1?"":"S"}`}</span></div>
      {valid?<div className="diagnostic-clean"><div className="clean-icon"><Check size={14}/></div><div><b>Everything looks good</b><span>Lexer and parser completed without errors. Your program is ready to run.</span></div><Sparkles size={16}/></div>:<div className="diagnostic-list">{result.diagnostics.map((d,i)=><div className="diagnostic-row" key={i}><div className="diagnostic-symbol"><X size={13}/></div><div className="diagnostic-message"><b>{d.message}</b><span>Line {d.line}, column {d.column}{d.suggestion?` · Suggestion: ${d.suggestion}`:""}</span></div><span className="diagnostic-location">L{d.line}:C{d.column}</span></div>)}</div>}
    </section>
    <footer className="statusbar"><div><span className="status-green"/> MiniLang compiler <span className="status-sep">|</span> TypeScript engine</div><div><span><Zap size={12}/> {valid?"Pipeline healthy":"Needs attention"}</span><span>Built for learning compiler design</span></div></footer>
    <button className="run-fab" onClick={run}><Play size={16} fill="currentColor"/> Run program <kbd>Ctrl ↵</kbd></button>
  </div>;
}
export default App;