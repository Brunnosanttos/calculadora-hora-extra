// Estado da aplicação
let descontosPersonalizados = [];
let ganhosPersonalizados = [];
let nextId = 1;
let nextGanhoId = 1;

// Elementos do DOM
const inputSalarioBase = document.getElementById('salario-base');
const inputValorTicket = document.getElementById('valor-ticket');
const inputCargaSemanal = document.getElementById('carga-semanal');
const inputHorasExtras = document.getElementById('horas-extras');
const inputPercentualExtra = document.getElementById('percentual-extra');
const inputPercentualDSR = document.getElementById('percentual-dsr');

const inputDescNome = document.getElementById('desc-nome');
const inputDescValor = document.getElementById('desc-valor');
const btnAddDesc = document.getElementById('btn-add-desc');
const listaDescontos = document.getElementById('lista-descontos');

const inputGanhoNome = document.getElementById('ganho-nome');
const inputGanhoValor = document.getElementById('ganho-valor');
const btnAddGanho = document.getElementById('btn-add-ganho');
const listaGanhos = document.getElementById('lista-ganhos');

// Funções de Utilidade
const formatarMoeda = (valor) => {
    return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

// Local Storage
function salvarDados() {
    const dados = {
        salarioBase: inputSalarioBase.value,
        valorTicket: inputValorTicket.value,
        cargaSemanal: inputCargaSemanal.value,
        horasExtras: inputHorasExtras.value,
        percentualExtra: inputPercentualExtra.value,
        percentualDSR: inputPercentualDSR.value,
        descontosPersonalizados,
        ganhosPersonalizados,
        nextId,
        nextGanhoId
    };
    localStorage.setItem('calculadoraSalarioData', JSON.stringify(dados));
}

function carregarDados() {
    const dadosSalvos = localStorage.getItem('calculadoraSalarioData');
    if (dadosSalvos) {
        try {
            const dados = JSON.parse(dadosSalvos);
            if (dados.salarioBase !== undefined) inputSalarioBase.value = dados.salarioBase;
            if (dados.valorTicket !== undefined) inputValorTicket.value = dados.valorTicket;
            if (dados.cargaSemanal !== undefined) inputCargaSemanal.value = dados.cargaSemanal;
            if (dados.horasExtras !== undefined) inputHorasExtras.value = dados.horasExtras;
            if (dados.percentualExtra !== undefined) inputPercentualExtra.value = dados.percentualExtra;
            if (dados.percentualDSR !== undefined) inputPercentualDSR.value = dados.percentualDSR;
            
            if (dados.descontosPersonalizados) descontosPersonalizados = dados.descontosPersonalizados;
            if (dados.ganhosPersonalizados) ganhosPersonalizados = dados.ganhosPersonalizados;
            
            if (dados.nextId) nextId = dados.nextId;
            if (dados.nextGanhoId) nextGanhoId = dados.nextGanhoId;
            
            renderizarDescontos();
            renderizarGanhos();
        } catch (e) {
            console.error("Erro ao carregar dados do localStorage", e);
        }
    }
}

// Gerenciamento de Descontos
function adicionarDesconto() {
    const nome = inputDescNome.value.trim();
    const valor = parseFloat(inputDescValor.value);

    if (!nome) {
        alert("Por favor, insira um nome para o desconto.");
        return;
    }
    if (isNaN(valor) || valor <= 0) {
        alert("Por favor, insira um valor válido para o desconto.");
        return;
    }

    const desconto = { id: nextId++, nome, valor };
    descontosPersonalizados.push(desconto);
    
    inputDescNome.value = '';
    inputDescValor.value = '';
    
    renderizarDescontos();
    calcularSalario(); // Atualiza em tempo real
}

function removerDesconto(id) {
    descontosPersonalizados = descontosPersonalizados.filter(d => d.id !== id);
    renderizarDescontos();
    calcularSalario(); // Atualiza em tempo real
}

function editarDesconto(id) {
    const desc = descontosPersonalizados.find(d => d.id === id);
    if (desc) {
        inputDescNome.value = desc.nome;
        inputDescValor.value = desc.valor;
        removerDesconto(id);
        inputDescNome.focus();
    }
}

function renderizarDescontos() {
    listaDescontos.innerHTML = '';
    const divResCustomDiscounts = document.getElementById('res-custom-discounts');
    divResCustomDiscounts.innerHTML = '';

    descontosPersonalizados.forEach(desc => {
        // Renderiza na lista de inputs
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${desc.nome} - <strong>${formatarMoeda(desc.valor)}</strong></span>
            <div>
                <button class="btn-remove" style="color: var(--primary); font-size: 0.9rem;" onclick="editarDesconto(${desc.id})" title="Editar">✏️</button>
                <button class="btn-remove" onclick="removerDesconto(${desc.id})" title="Remover">✖</button>
            </div>
        `;
        listaDescontos.appendChild(li);

        // Renderiza nos resultados
        const resItem = document.createElement('div');
        resItem.className = 'result-item';
        resItem.innerHTML = `
            <span>🏷️ ${desc.nome}</span>
            <span>- ${formatarMoeda(desc.valor)}</span>
        `;
        divResCustomDiscounts.appendChild(resItem);
    });
}

// Gerenciamento de Ganhos
function adicionarGanho() {
    const nome = inputGanhoNome.value.trim();
    const valor = parseFloat(inputGanhoValor.value);

    if (!nome) {
        alert("Por favor, insira um nome para o ganho.");
        return;
    }
    if (isNaN(valor) || valor <= 0) {
        alert("Por favor, insira um valor válido para o ganho.");
        return;
    }

    const ganho = { id: nextGanhoId++, nome, valor };
    ganhosPersonalizados.push(ganho);
    
    inputGanhoNome.value = '';
    inputGanhoValor.value = '';
    
    renderizarGanhos();
    calcularSalario();
}

function removerGanho(id) {
    ganhosPersonalizados = ganhosPersonalizados.filter(g => g.id !== id);
    renderizarGanhos();
    calcularSalario();
}

function editarGanho(id) {
    const ganho = ganhosPersonalizados.find(g => g.id === id);
    if (ganho) {
        inputGanhoNome.value = ganho.nome;
        inputGanhoValor.value = ganho.valor;
        removerGanho(id);
        inputGanhoNome.focus();
    }
}

function renderizarGanhos() {
    listaGanhos.innerHTML = '';
    const divResCustomGains = document.getElementById('res-custom-gains');
    divResCustomGains.innerHTML = '';

    ganhosPersonalizados.forEach(ganho => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${ganho.nome} - <strong>${formatarMoeda(ganho.valor)}</strong></span>
            <div>
                <button class="btn-remove" style="color: var(--primary); font-size: 0.9rem;" onclick="editarGanho(${ganho.id})" title="Editar">✏️</button>
                <button class="btn-remove" style="color: var(--gain-color);" onclick="removerGanho(${ganho.id})" title="Remover">✖</button>
            </div>
        `;
        listaGanhos.appendChild(li);

        const resItem = document.createElement('div');
        resItem.className = 'result-item extra-gain';
        resItem.innerHTML = `
            <span>📈 ${ganho.nome}</span>
            <span>+ ${formatarMoeda(ganho.valor)}</span>
        `;
        divResCustomGains.appendChild(resItem);
    });
}

// Lógica de Cálculo INSS Progressivo (Tabela 2026)
function calcularINSS(salario) {
    let inss = 0;
    if (salario <= 1621.00) {
        inss = salario * 0.075;
    } else if (salario <= 2902.84) {
        inss = (1621.00 * 0.075) + ((salario - 1621.00) * 0.09);
    } else if (salario <= 4354.27) {
        inss = (1621.00 * 0.075) + ((2902.84 - 1621.00) * 0.09) + ((salario - 2902.84) * 0.12);
    } else if (salario <= 8475.55) {
        inss = (1621.00 * 0.075) + ((2902.84 - 1621.00) * 0.09) + ((4354.27 - 2902.84) * 0.12) + ((salario - 4354.27) * 0.14);
    } else {
        // Teto
        inss = (1621.00 * 0.075) + ((2902.84 - 1621.00) * 0.09) + ((4354.27 - 2902.84) * 0.12) + ((8475.55 - 4354.27) * 0.14);
    }
    return inss;
}

// Lógica Principal de Cálculo
function calcularSalario() {
    const salarioBase = parseFloat(inputSalarioBase.value) || 0;
    const cargaSemanal = parseFloat(inputCargaSemanal.value) || 40;
    const qtdHorasExtras = parseFloat(inputHorasExtras.value) || 0;
    const percentualExtra = (parseFloat(inputPercentualExtra.value) || 50) / 100;
    const percentualDSR = (parseFloat(inputPercentualDSR.value) || 25) / 100;

    if (salarioBase === 0) return; // Aguarda dados

    // 1. Cálculos de base
    const horasMensais = cargaSemanal * 5;
    const valorHora = salarioBase / horasMensais;

    // 2. Cálculos de horas extras
    const valorHoraExtra = valorHora * (1 + percentualExtra);
    const totalHorasExtras = qtdHorasExtras * valorHoraExtra;

    // 3. Cálculo do DSR
    const valorDSR = totalHorasExtras * percentualDSR;

    // 3.5. Ganhos Customizados
    const totalGanhosCustomizados = ganhosPersonalizados.reduce((acc, curr) => acc + curr.valor, 0);
    const totalExtrasEGanhos = totalHorasExtras + valorDSR + totalGanhosCustomizados;

    // 4. Total Bruto
    const totalBruto = salarioBase + totalExtrasEGanhos;

    // 5. INSS
    const inss = calcularINSS(totalBruto);
    const inssPorcentagemEfetiva = totalBruto > 0 ? ((inss / totalBruto) * 100).toFixed(2) : 0;
    
    // INSS sem as horas extras para calcular o insight
    const inssBase = calcularINSS(salarioBase);
    const inssAumento = inss - inssBase;

    // 6. Descontos Customizados e Ticket
    const valorTicket = parseFloat(inputValorTicket.value) || 0;
    const descontoTicket = valorTicket * 0.10;

    const totalDescontosCustomizados = descontosPersonalizados.reduce((acc, curr) => acc + curr.valor, 0);
    const totalDescontos = inss + descontoTicket + totalDescontosCustomizados;

    // 7. Salário Líquido
    const salarioLiquido = totalBruto - totalDescontos;

    // 8. Atualizar DOM (Ganhos)
    document.getElementById('res-salario-base').innerText = formatarMoeda(salarioBase);
    
    const containerValorExtra = document.getElementById('container-valor-extra');
    const containerValorDSR = document.getElementById('container-valor-dsr');
    if (totalHorasExtras > 0) {
        containerValorExtra.style.display = 'flex';
        containerValorDSR.style.display = 'flex';
        document.getElementById('res-valor-extra').innerText = formatarMoeda(totalHorasExtras);
        document.getElementById('res-valor-dsr').innerText = formatarMoeda(valorDSR);
    } else {
        containerValorExtra.style.display = 'none';
        containerValorDSR.style.display = 'none';
    }
    
    const containerTotalExtras = document.getElementById('container-total-extras');
    if (totalExtrasEGanhos > 0) {
        containerTotalExtras.style.display = 'flex';
        document.getElementById('res-total-extras').innerText = formatarMoeda(totalExtrasEGanhos);
    } else {
        containerTotalExtras.style.display = 'none';
    }

    document.getElementById('res-total-bruto').innerText = formatarMoeda(totalBruto);

    // 9. Atualizar DOM (Descontos)
    document.getElementById('res-inss-percent').innerText = inssPorcentagemEfetiva;
    document.getElementById('res-inss-valor').innerText = `- ${formatarMoeda(inss)}`;
    
    const containerTicket = document.getElementById('container-desc-ticket');
    if (descontoTicket > 0) {
        containerTicket.style.display = 'flex';
        document.getElementById('res-ticket-valor').innerText = `- ${formatarMoeda(descontoTicket)}`;
    } else {
        containerTicket.style.display = 'none';
    }

    document.getElementById('res-total-descontos').innerText = `- ${formatarMoeda(totalDescontos)}`;
    
    // 10. Atualizar DOM (Líquido)
    document.getElementById('res-salario-liquido').innerText = formatarMoeda(salarioLiquido);

    // 11. Insights
    const containerInsights = document.getElementById('container-insights');
    if (totalHorasExtras > 0) {
        containerInsights.style.display = 'block';
        const porcentagemExtraNoSalario = totalBruto > 0 ? ((totalExtrasEGanhos / totalBruto) * 100).toFixed(1) : 0;
        document.getElementById('insight-percent-extra').innerText = `${porcentagemExtraNoSalario}%`;
        document.getElementById('insight-inss-extra').innerText = formatarMoeda(inssAumento > 0 ? inssAumento : 0);
    } else {
        containerInsights.style.display = 'none';
    }
    
    // Salva o estado atual no Local Storage
    salvarDados();
}

// Event Listeners
btnAddDesc.addEventListener('click', adicionarDesconto);
btnAddGanho.addEventListener('click', adicionarGanho);

// Atualização em tempo real nos inputs
const inputsParaAtualizacao = [
    inputSalarioBase, inputValorTicket, inputCargaSemanal, inputHorasExtras, 
    inputPercentualExtra, inputPercentualDSR
];

inputsParaAtualizacao.forEach(input => {
    input.addEventListener('input', calcularSalario);
});

// Adicionar desconto com a tecla Enter
inputDescValor.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        adicionarDesconto();
    }
});

// Adicionar ganho com a tecla Enter
inputGanhoValor.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        adicionarGanho();
    }
});

// Inicialização: Carregar dados salvos
carregarDados();
if (inputSalarioBase.value) {
    calcularSalario();
}
