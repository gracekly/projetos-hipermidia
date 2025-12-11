const API_URL = 'http://localhost:3000/pets';
let idEmEdicao = null;



async function carregarPets(filtros = {}) {
    try {
        const params = new URLSearchParams(filtros);
        const url = params.toString()
            ? `${API_URL}?${params.toString()}`
            : API_URL;

        const resposta = await fetch(url);
        let pets = await resposta.json();

        // ordenação na tela
        const ordem = document.getElementById('filtro_ordem')?.value || 'az';
        pets.sort((a, b) => {
            const nomeA = (a.petNome || '').toLowerCase();
            const nomeB = (b.petNome || '').toLowerCase();
            if (nomeA < nomeB) return ordem === 'az' ? -1 : 1;
            if (nomeA > nomeB) return ordem === 'az' ? 1 : -1;
            return 0;
        });

        preencherTabela(pets);
    } catch (erro) {
        console.error('Erro ao carregar pets:', erro);
    }
}



function preencherTabela(pets) {
    const tbody = document.querySelector('#tabela_pets tbody');
    tbody.innerHTML = '';

    pets.forEach((pet) => {
        const tr = document.createElement('tr');

        const tdPet = document.createElement('td');
        tdPet.textContent = pet.petNome;

        const tdEspecie = document.createElement('td');
        tdEspecie.textContent = pet.especie;

        const tdTutor = document.createElement('td');
        tdTutor.textContent = pet.tutorNome;

        const tdServicos = document.createElement('td');
        tdServicos.textContent = (pet.servicos || []).join(', ');

        const tdData = document.createElement('td');
        tdData.textContent = pet.proximaData || '';

        const tdAcoes = document.createElement('td');

        const btnEditar = document.createElement('button');
        btnEditar.textContent = 'Editar';

        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = 'Excluir';

        // EDITAR: preencher formulário
        btnEditar.addEventListener('click', () => {
            idEmEdicao = pet.id; // guarda o id

            document.getElementById('nome_pet').value = pet.petNome;
            document.getElementById('especie_pet').value = pet.especie;
            document.getElementById('raca_pet').value = pet.raca || '';
            document.getElementById('anos_pet').value = pet.idadeMeses
                ? Math.floor(pet.idadeMeses / 12)
                : 0;
            document.getElementById('meses_pet').value = pet.idadeMeses
                ? pet.idadeMeses % 12
                : 0;
            document.getElementById('nome_tutor').value = pet.tutorNome || '';
            document.getElementById('telefone_tutor').value = pet.tutorTelefone || '';
            document.getElementById('data_agendamento').value = pet.proximaData || '';

            // checkboxes de serviços
            const checkboxes = document.querySelectorAll('input[name="servicos"]');
            checkboxes.forEach((chk) => {
                chk.checked = (pet.servicos || []).includes(chk.value);
            });
        });

        // EXCLUIR 
        btnExcluir.addEventListener('click', async () => {
            if (!confirm(`Excluir o pet ${pet.petNome}?`)) return;

            try {
                const resp = await fetch(`${API_URL}/${pet.id}`, {
                    method: 'DELETE',
                });
                if (!resp.ok) {
                    console.error('Erro ao excluir pet');
                    return;
                }
                await carregarPets();
            } catch (erro) {
                console.error('Erro ao excluir pet:', erro);
            }
        });

        tdAcoes.appendChild(btnEditar);
        tdAcoes.appendChild(btnExcluir);



        tr.appendChild(tdPet);
        tr.appendChild(tdEspecie);
        tr.appendChild(tdTutor);
        tr.appendChild(tdServicos);
        tr.appendChild(tdData);
        tr.appendChild(tdAcoes);

        tbody.appendChild(tr);
    });
}


window.addEventListener('DOMContentLoaded', () => {
    const filtroEspecie = document.getElementById('filtro_especie');
    const filtroServico = document.getElementById('filtro_servico');
    const filtroData = document.getElementById('filtro_data');
    const filtroOrdem = document.getElementById('filtro_ordem');

    function aplicarFiltros() {
        const filtros = {};

        if (filtroEspecie.value) filtros.especie = filtroEspecie.value;
        if (filtroServico.value) filtros.servico = filtroServico.value;
        if (filtroData.value) filtros.data = filtroData.value;

        carregarPets(filtros);
    }

    filtroEspecie.addEventListener('change', aplicarFiltros);
    filtroServico.addEventListener('change', aplicarFiltros);
    filtroData.addEventListener('change', aplicarFiltros);
    filtroOrdem.addEventListener('change', aplicarFiltros);


    // carregar tudo na abertura
    carregarPets();

    filtroEspecie.addEventListener('change', aplicarFiltros);
    filtroServico.addEventListener('change', aplicarFiltros);
    filtroData.addEventListener('change', aplicarFiltros);

    const form = document.getElementById('form-pet');
    form.addEventListener('submit', async (event) => {
        event.preventDefault();

        const petNome = document.getElementById('nome_pet').value;
        const especie = document.getElementById('especie_pet').value;
        const raca = document.getElementById('raca_pet').value;
        const anos = Number(document.getElementById('anos_pet').value) || 0;
        const meses = Number(document.getElementById('meses_pet').value) || 0;
        const idadeMeses = anos * 12 + meses;
        const tutorNome = document.getElementById('nome_tutor').value;
        const tutorTelefone = document.getElementById('telefone_tutor').value;
        const data = document.getElementById('data_agendamento').value;

        const servicosSelecionados = Array.from(
            document.querySelectorAll('input[name="servicos"]:checked')
        ).map((chk) => chk.value);

        const novoPet = {
            petNome,
            especie,
            raca,
            idadeMeses,
            tutorNome,
            tutorTelefone,
            servicos: servicosSelecionados,
            proximaData: data,
        };

        try {
            const url = idEmEdicao ? `${API_URL}/${idEmEdicao}` : API_URL;
            const method = idEmEdicao ? 'PUT' : 'POST';

            const resp = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(novoPet),
            });



            if (!resp.ok) {
                console.error('Erro ao salvar pet');
                return;
            }

            form.reset();
            idEmEdicao = null;

            await carregarPets();
        } catch (erro) {
            console.error('Erro ao enviar pet:', erro);
        }
    });
});
