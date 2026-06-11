let jogosBase = [];

function carregarJogos(jogosFiltrados = []) {
    const container = document.getElementById("table-container");
    if (!container) return;

    container.innerHTML = "";
    const fragment = document.createDocumentFragment();

    function getRodada(data) {
        if (!data) return "Sem Data";
        const dia = parseInt(data.split("/")[0], 10);

        if (dia <= 17) return "1ª Rodada";
        if (dia >= 18 && dia <= 23) return "2ª Rodada";
        return "3ª Rodada";
    }

    let rodadaAtual = null;

    jogosFiltrados.forEach(jogo => {
        const rodadaDoJogo = getRodada(jogo.data);

        if (rodadaDoJogo !== rodadaAtual) {
            rodadaAtual = rodadaDoJogo;

            const header = document.createElement("h2");
            header.className = "rodada-header";
            header.innerHTML = `⚽ ${rodadaAtual} da fase de grupos`;
            fragment.appendChild(header);
        }

        const card = document.createElement("div");
        card.className = "match-card";

        card.innerHTML = `
            <div class="match-date">${jogo.data}</div>
            <div class="teams-container">
                <div class="team-box">
                    <a href="${jogo.saibaMais1 || '#'}" target="_blank">
                        <img src="${jogo.image1}" alt="Bandeira ${jogo.time1}">
                    </a>
                    <span>${jogo.time1}</span>
                </div>

                <div class="score-box">
                    <span class="score-time1">${jogo.score1}</span>
                    <span class="vs">X</span>
                    <span class="score-time2">${jogo.score2}</span>
                </div>

                <div class="team-box">
                    <a href="${jogo.saibaMais2 || '#'}" target="_blank">
                        <img src="${jogo.image2}" alt="Bandeira ${jogo.time2}">
                    </a>
                    <span>${jogo.time2}</span>
                </div>
            </div> 
            
            <div class="actions-container" style="text-align: center; margin-top: 15px; padding-top: 10px; border-top: 1px dashed rgba(255,255,255,0.1);">
                <button onclick="prepararEdicao(${jogo.id})" style="cursor:pointer; background: #230a4b; color: white; border: 1px solid #9c9696; padding: 4px 8px; border-radius: 4px;">✏️ Editar / Inserir Placar</button>
                <button onclick="excluirJogo(${jogo.id})" style="cursor:pointer; background: #7c1c1c; color: white; border: 1px solid #9c9696; padding: 4px 8px; border-radius: 4px; margin-left: 10px;">❌ Excluir</button>
            </div>
        `;

        fragment.appendChild(card);
    });

    container.appendChild(fragment);
}

function configurarBusca() {
    const inputBusca = document.getElementById("search-input");
    const container = document.getElementById("table-container");
    if (!inputBusca || !container) return;

    function removerAcentos(texto) {
        return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    }

    inputBusca.addEventListener("input", () => {
        const textoFiltrado = removerAcentos(inputBusca.value.toLowerCase());

        const jogosFiltrados = jogosBase.filter((jogo) => {
            const time1SemAcento = removerAcentos(jogo.time1 || "");
            const time2SemAcento = removerAcentos(jogo.time2 || "");
            const dataPartida = jogo.data || "";

            return (
                time1SemAcento.includes(textoFiltrado) ||
                time2SemAcento.includes(textoFiltrado) ||
                dataPartida.includes(textoFiltrado)
            );
        });

        if (jogosFiltrados.length === 0) {
            container.innerHTML = `<p style="padding: 20px;">Nenhum jogo encontrado para a busca: "${inputBusca.value}".</p>`;
        } else {
            carregarJogos(jogosFiltrados);
        }
    });
}

async function atualizarListaNaTela() {
    try {
        const resposta = await fetch('/api/jogos');
        const dadosDoJogo = await resposta.json();
        jogosBase = dadosDoJogo;
        carregarJogos(dadosDoJogo);
    } catch (err) {
        console.error("Erro ao recarregar a lista:", err);
    }
}

async function excluirJogo(id) {
    if (confirm("Deseja realmente excluir essa partida cachorro?")) {
        try {
            const resposta = await fetch(`/api/jogos/${id}`, { method: 'DELETE' });
            if (resposta.ok) {
                alert("Partida removida com sucesso!");
                atualizarListaNaTela();
            } else {
                alert("Erro ao remover partida.");
            }
        } catch (err) {
            console.error(err);
        }
    }
}

async function prepararEdicao(id) {
    try {
        const res = await fetch(`/api/jogos/${id}`);
        const jogo = await res.json();

        const dataFormatada = jogo.data_partida.split("T")[0];

        document.getElementById("data_partida").value = dataFormatada;
        document.getElementById("equipe1_id").value = jogo.equipe1_id;
        document.getElementById("equipe2_id").value = jogo.equipe2_id;
        document.getElementById("gols_equipe1").value = jogo.gols_equipe1 !== null ? jogo.gols_equipe1 : "";
        document.getElementById("gols_equipe2").value = jogo.gols_equipe2 !== null ? jogo.gols_equipe2 : "";
        document.getElementById("status").value = jogo.status;

        const formJogo = document.getElementById("form-jogo");
        formJogo.dataset.modoEdicao = id;
        
        document.querySelector("#form-jogo button[type='submit']").innerText = "Confirmar Placar / Atualizar";
        
        const antigoBtn = document.getElementById("btn-cancelar-edicao");
        if (antigoBtn) antigoBtn.remove();

        const btnCancelar = document.createElement("button");
        btnCancelar.id = "btn-cancelar-edicao";
        btnCancelar.type = "button";
        btnCancelar.innerText = "Cancelar Edição";
        btnCancelar.style = "margin-top: 5px; padding: 12px; font-weight: bold; cursor: pointer; border: none; border-radius: 4px; background: #555; color: white;";
        btnCancelar.onclick = () => removerModoEdicao();
        
        formJogo.appendChild(btnCancelar);
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
        alert("Erro ao buscar dados da partida.");
    }
}

function removerModoEdicao() {
    const formJogo = document.getElementById("form-jogo");
    if (formJogo) {
        formJogo.reset();
        delete formJogo.dataset.modoEdicao;
        document.querySelector("#form-jogo button[type='submit']").innerText = "Salvar Partida";
        const btnCancelar = document.getElementById("btn-cancelar-edicao");
        if (btnCancelar) btnCancelar.remove();
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    await atualizarListaNaTela();
    configurarBusca();

    const selectEquipe1 = document.getElementById("equipe1_id");
    const selectEquipe2 = document.getElementById("equipe2_id");

    if (selectEquipe1 && selectEquipe2) {
        try {
            const resEquipes = await fetch('/api/equipes');
            const equipes = await resEquipes.json();

            let opcoes = '<option value="">Selecione uma equipe...</option>';
            equipes.forEach(eq => {
                opcoes += `<option value="${eq.id}">${eq.nome}</option>`;
            });

            selectEquipe1.innerHTML = opcoes;
            selectEquipe2.innerHTML = opcoes;
        } catch (err) {
            console.error("Erro ao buscar equipes:", err);
        }
    }

    const formJogo = document.getElementById("form-jogo");
    if (formJogo) {
        formJogo.addEventListener("submit", async (e) => {
            e.preventDefault();

            const equipe1_id = document.getElementById("equipe1_id").value;
            const equipe2_id = document.getElementById("equipe2_id").value;

            if (equipe1_id === equipe2_id) {
                alert("Uma equipe não pode jogar contra ela mesma, pae!");
                return;
            }

            const gols1Input = document.getElementById("gols_equipe1").value;
            const gols2Input = document.getElementById("gols_equipe2").value;

            const gols_equipe1 = gols1Input !== "" ? parseInt(gols1Input) : null;
            const gols_equipe2 = gols2Input !== "" ? parseInt(gols2Input) : null;

            let statusFinal = document.getElementById("status").value;
            if (gols_equipe1 !== null && gols_equipe2 !== null) {
                statusFinal = "encerrada";
            } else if (gols_equipe1 === null && gols_equipe2 === null) {
                statusFinal = "agendada";
            }

            const dadosJogo = {
                data_partida: document.getElementById("data_partida").value,
                equipe1_id: parseInt(equipe1_id),
                equipe2_id: parseInt(equipe2_id),
                gols_equipe1,
                gols_equipe2,
                status: statusFinal
            };

            const idEdicao = formJogo.dataset.modoEdicao;
            const url = idEdicao ? `/api/jogos/${idEdicao}` : '/api/jogos';
            const metodo = idEdicao ? 'PUT' : 'POST';

            try {
                const resposta = await fetch(url, {
                    method: metodo,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(dadosJogo)
                });

                if (resposta.ok) {
                    alert(idEdicao ? "Placar atualizado cachorro!" : "Partida criada pae!");
                    
                    removerModoEdicao();
                    
                    atualizarListaNaTela();
                } else {
                    alert("Erro ao processar requisição no servidor.");
                }
            } catch (err) {
                console.error(err);
            }
        });
    }
});