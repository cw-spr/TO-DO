let tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
let filtroAtual = "todas";


if (localStorage.getItem("dark") === "true") {
  document.body.classList.add("dark");
}

document.getElementById("btnAdicionar").addEventListener("click", adicionarTarefa);
document.getElementById("inputTarefa").addEventListener("keypress", e => {
  if (e.key === "Enter") adicionarTarefa();
});

window.addEventListener("load", () => {
  verificarNotificacoes();
});

function salvar() {
  localStorage.setItem("tarefas", JSON.stringify(tarefas));
}

function adicionarTarefa() {
  const input = document.getElementById("inputTarefa");
  const prioridade = document.getElementById("inputPrioridade").value;
  const dataLimite = document.getElementById("inputData").value || null;

  if (!input.value.trim()) return;

  tarefas.push({
    id: Date.now(),
    texto: input.value,
    prioridade: prioridade,
    dataLimite: dataLimite,
    concluida: false,
  });

  input.value = "";
  document.getElementById("inputData").value = "";
  salvar();
  renderizarTarefas();
}

function renderizarTarefas() {
  const lista = document.getElementById("lista");
  lista.innerHTML = "";

  
  tarefas.sort((a, b) => {
    const ordem = { alta: 0, media: 1, baixa: 2 };
  
    if (ordem[a.prioridade] !== ordem[b.prioridade]) {
      return ordem[a.prioridade] - ordem[b.prioridade];
    }
    
    if (!a.dataLimite && !b.dataLimite) return 0;
    if (!a.dataLimite) return 1;  
    if (!b.dataLimite) return -1; 
    return a.dataLimite.localeCompare(b.dataLimite); 
  });

  let filtradas = tarefas.filter(t => {
    if (filtroAtual === "pendentes") return !t.concluida;
    if (filtroAtual === "concluidas") return t.concluida;
    return true;
  });

  if (filtradas.length === 0) {
    lista.innerHTML = "<p style='text-align:center; opacity:0.6'>Sem tarefas 😴</p>";
    return;
  }

  const hoje = new Date().toISOString().split("T")[0];

  filtradas.forEach(t => {
    const li = document.createElement("li");
    li.className = t.concluida ? "concluida" : "";

    let corPrioridade = {
      alta: "#ff4d4d",
      media: "#ffa500",
      baixa: "#4caf50"
    }[t.prioridade] || "#999";

    let atraso = "";
    if (t.dataLimite && !t.concluida && t.dataLimite < hoje) atraso = "atrasada";

    li.innerHTML = `
      <span class="texto" onclick="marcarComoConcluida(${t.id})">${t.texto}</span>
      <span class="prioridade" style="background-color:${corPrioridade}" title="Prioridade: ${t.prioridade}"></span>
      <span class="dataLimite ${atraso}" title="Data limite">${t.dataLimite || ""}</span>
      <div class="acoes">
        <button class="editar" onclick="editarTarefa(${t.id})">✏️</button>
        <button class="remover" onclick="removerTarefa(${t.id})">🗑️</button>
      </div>
    `;

    lista.appendChild(li);
  });
}

function marcarComoConcluida(id) {
  tarefas = tarefas.map(t =>
    t.id === id ? { ...t, concluida: !t.concluida } : t
  );
  salvar();
  renderizarTarefas();
}

function editarTarefa(id) {
  const tarefa = tarefas.find(t => t.id === id);
  if (!tarefa) return;

 
  const novoTexto = prompt("Editar tarefa:", tarefa.texto);
  if (!novoTexto) return;


  const novaPrioridade = prompt("Editar prioridade (alta, media, baixa):", tarefa.prioridade);
  if (!["alta","media","baixa"].includes(novaPrioridade)) return alert("Prioridade inválida!");


  const novaData = prompt("Editar data limite (YYYY-MM-DD) ou deixe vazio:", tarefa.dataLimite || "");
  if (novaData && !/^\d{4}-\d{2}-\d{2}$/.test(novaData)) return alert("Data inválida!");

  tarefas = tarefas.map(t =>
    t.id === id ? { ...t, texto: novoTexto, prioridade: novaPrioridade, dataLimite: novaData || null } : t
  );
  salvar();
  renderizarTarefas();
}

function removerTarefa(id) {
  tarefas = tarefas.filter(t => t.id !== id);
  salvar();
  renderizarTarefas();
}

function filtrar(tipo) {
  filtroAtual = tipo;
  renderizarTarefas();
}

function toggleDark() {
  document.body.classList.toggle("dark");
  localStorage.setItem("dark", document.body.classList.contains("dark"));
}


function verificarNotificacoes() {
  if (!("Notification" in window)) return; 

  if (Notification.permission !== "granted") {
    Notification.requestPermission();
  }

  const hoje = new Date().toISOString().split("T")[0];
  const vencidasHoje = tarefas.filter(t => !t.concluida && t.dataLimite === hoje);

  if (vencidasHoje.length > 0 && Notification.permission === "granted") {
    new Notification(`Você tem ${vencidasHoje.length} tarefa(s) com prazo para hoje!`);
  }
}

renderizarTarefas();