const STORAGE_KEY = 'facilita-compras-itens';

const formItem = document.getElementById('form-item');
const inputNome = document.getElementById('nome-item');
const inputQuantidade = document.getElementById('quantidade-item');
const inputPreco = document.getElementById('preco-item');
const listaItens = document.getElementById('lista-itens');
const valorTotalEl = document.getElementById('valor-total');
const btnLimpar = document.getElementById('btn-limpar');

const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

let itens = carregarItens();

function carregarItens() {
    try {
        const salvo = localStorage.getItem(STORAGE_KEY);
        if (!salvo) return [];
        const dados = JSON.parse(salvo);
        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }
}

function salvarItens() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(itens));
    } catch {
        // Ignora erro caso o armazenamento esteja indisponivel
    }
}

function formatarMoeda(valor) {
    return formatadorMoeda.format(valor);
}

function gerarId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function atualizarTotal() {
    const total = itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
    valorTotalEl.textContent = formatarMoeda(total);
}

function criarElementoItem(item) {
    const li = document.createElement('li');
    li.dataset.id = item.id;
    if (item.comprado) {
        li.classList.add('item-comprado');
    }

    const principal = document.createElement('div');
    principal.className = 'item-principal';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'item-checkbox';
    checkbox.checked = Boolean(item.comprado);
    checkbox.setAttribute('aria-label', `Marcar ${item.nome} como comprado`);

    const info = document.createElement('div');
    info.className = 'item-info';

    const nomeEl = document.createElement('span');
    nomeEl.className = 'item-nome';
    nomeEl.textContent = item.nome;

    const subtotal = item.quantidade * item.preco;
    const detalhesEl = document.createElement('span');
    detalhesEl.className = 'item-detalhes';
    detalhesEl.textContent = `${item.quantidade}x ${formatarMoeda(item.preco)} = ${formatarMoeda(subtotal)}`;

    info.append(nomeEl, detalhesEl);
    principal.append(checkbox, info);

    const acoes = document.createElement('div');
    acoes.className = 'item-acoes';

    const btnDiminuir = document.createElement('button');
    btnDiminuir.type = 'button';
    btnDiminuir.className = 'btn-qtd';
    btnDiminuir.dataset.acao = 'diminuir';
    btnDiminuir.textContent = '-';
    btnDiminuir.setAttribute('aria-label', `Diminuir quantidade de ${item.nome}`);

    const btnAumentar = document.createElement('button');
    btnAumentar.type = 'button';
    btnAumentar.className = 'btn-qtd';
    btnAumentar.dataset.acao = 'aumentar';
    btnAumentar.textContent = '+';
    btnAumentar.setAttribute('aria-label', `Aumentar quantidade de ${item.nome}`);

    const btnRemover = document.createElement('button');
    btnRemover.type = 'button';
    btnRemover.className = 'btn-remover';
    btnRemover.dataset.acao = 'remover';
    btnRemover.textContent = 'Remover';

    acoes.append(btnDiminuir, btnAumentar, btnRemover);
    li.append(principal, acoes);

    return li;
}

function renderizar() {
    listaItens.innerHTML = '';

    if (itens.length === 0) {
        const vazio = document.createElement('li');
        vazio.className = 'lista-vazia';
        vazio.textContent = 'Nenhum item adicionado ainda.';
        listaItens.appendChild(vazio);
        btnLimpar.hidden = true;
    } else {
        const fragmento = document.createDocumentFragment();
        for (const item of itens) {
            fragmento.appendChild(criarElementoItem(item));
        }
        listaItens.appendChild(fragmento);
        btnLimpar.hidden = false;
    }

    atualizarTotal();
}

function adicionarItem(event) {
    event.preventDefault();

    const nome = inputNome.value.trim();
    const quantidade = Number.parseInt(inputQuantidade.value, 10);
    const preco = Number.parseFloat(inputPreco.value);

    if (!nome || Number.isNaN(quantidade) || quantidade < 1 || Number.isNaN(preco) || preco < 0) {
        return;
    }

    itens.push({
        id: gerarId(),
        nome,
        quantidade,
        preco,
        comprado: false
    });

    salvarItens();
    renderizar();

    formItem.reset();
    inputQuantidade.value = '1';
    inputNome.focus();
}

function aoClicarNaLista(event) {
    const li = event.target.closest('li[data-id]');
    if (!li) return;

    const { id } = li.dataset;
    const indice = itens.findIndex((item) => item.id === id);
    if (indice === -1) return;

    if (event.target.matches('.item-checkbox')) {
        itens[indice].comprado = event.target.checked;
        salvarItens();
        renderizar();
        return;
    }

    const botao = event.target.closest('button[data-acao]');
    if (!botao) return;

    const { acao } = botao.dataset;
    if (acao === 'aumentar') {
        itens[indice].quantidade += 1;
    } else if (acao === 'diminuir') {
        if (itens[indice].quantidade > 1) {
            itens[indice].quantidade -= 1;
        } else {
            itens.splice(indice, 1);
        }
    } else if (acao === 'remover') {
        itens.splice(indice, 1);
    }

    salvarItens();
    renderizar();
}

function limparLista() {
    itens = [];
    salvarItens();
    renderizar();
    inputNome.focus();
}

formItem.addEventListener('submit', adicionarItem);
listaItens.addEventListener('click', aoClicarNaLista);
btnLimpar.addEventListener('click', limparLista);

renderizar();
