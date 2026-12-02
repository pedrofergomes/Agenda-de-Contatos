class Contato {
  constructor(nome, email, telefone = "") {
    this.nome = nome;
    this.email = email;
    this.telefone = telefone;
  }

  descricao() {
    let texto = `${this.nome} <${this.email}>`;
    if (this.telefone) {
      texto += ` - ${this.telefone}`;
    }
    return texto;
  }

  dominio() {
    return this.email.split("@")[1];
  }

  static fromJSON(obj) {
    if (obj.favorito) {
      return new ContatoFavorito(obj.nome, obj.email, obj.telefone);
    }
    return new Contato(obj.nome, obj.email, obj.telefone);
  }

  toJSON() {
    return {
      nome: this.nome,
      email: this.email,
      telefone: this.telefone,
      favorito: this instanceof ContatoFavorito
    };
  }
}

class ContatoFavorito extends Contato {
  constructor(nome, email, telefone = "") {
    super(nome, email, telefone);
    this.favorito = true;
  }

  descricao() {
    return `⭐ ${super.descricao()}`;
  }
}

let contatos = [];

const form = document.getElementById("formContato");
const lista = document.getElementById("lista");
const saidaJSON = document.getElementById("saidaJSON");
const buscaInput = document.getElementById("busca");
const btnTema = document.getElementById("btnTema");
const btnLimpar = document.getElementById("btnLimpar");
const visitasEl = document.getElementById("visitas");

function salvarContatos() {
  localStorage.setItem("contatos_agenda", JSON.stringify(contatos));
}

function carregarContatos() {
  const dados = localStorage.getItem("contatos_agenda");
  if (!dados) return;
  try {
    const parsed = JSON.parse(dados);
    contatos = parsed.map(item => Contato.fromJSON(item));
  } catch (e) {
    console.error("Erro ao ler JSON:", e);
    contatos = [];
  }
}

function renderizar(filtro = "") {
  lista.innerHTML = "";
  const filtrados = contatos
    .filter(c =>
      c.nome.toLowerCase().includes(filtro.toLowerCase()) ||
      c.email.toLowerCase().includes(filtro.toLowerCase())
    )
    .sort((a, b) => (b instanceof ContatoFavorito) - (a instanceof ContatoFavorito));

  filtrados.forEach((contato) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = contato.descricao();

    const btnRemover = document.createElement("button");
    btnRemover.textContent = "Excluir";
    btnRemover.onclick = () => {
      contatos = contatos.filter(c => c.email !== contato.email);
      salvarContatos();
      renderizar(buscaInput.value);
    };

    li.appendChild(span);
    li.appendChild(btnRemover);
    lista.appendChild(li);
  });

  saidaJSON.textContent = JSON.stringify(contatos, null, 2);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const nome = document.getElementById("nome").value.trim();
  const email = document.getElementById("email").value.trim();
  const telefone = document.getElementById("telefone").value.trim();
  const favorito = document.getElementById("favorito").checked;

  if (contatos.some(c => c.email.toLowerCase() === email.toLowerCase())) {
    alert("Já existe um contato cadastrado com este e-mail.");
    return;
  }

  const novoContato = favorito
    ? new ContatoFavorito(nome, email, telefone)
    : new Contato(nome, email, telefone);

  contatos.push(novoContato);
  salvarContatos();
  form.reset();
  renderizar(buscaInput.value);
});

buscaInput.addEventListener("input", () => renderizar(buscaInput.value));

btnLimpar.addEventListener("click", () => {
  contatos = [];
  salvarContatos();
  renderizar();
});

btnTema.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("tema_agenda", isDark ? "dark" : "light");
});

function iniciarSessao() {
  if (localStorage.getItem("tema_agenda") === "dark") {
    document.body.classList.add("dark");
  }
  let visitas = Number(sessionStorage.getItem("visitas_sessao") || 0) + 1;
  sessionStorage.setItem("visitas_sessao", visitas);
  visitasEl.textContent = `Visitas nesta sessão: ${visitas}`;
}

iniciarSessao();
carregarContatos();
renderizar();
