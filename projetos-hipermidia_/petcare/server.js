import express from 'express';
import cors from 'cors';
import './config/database.js';
import petService from './services/petService.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// POST /pets
app.post('/pets', async (req, res) => {
  try {
    const {
      petNome,
      especie,
      raca,
      idadeMeses,
      tutorNome,
      tutorTelefone,
      servicos,
      proximaData,
    } = req.body;

    if (!petNome || !especie || !tutorNome) {
      return res.status(400).json({
        error: 'Campos petNome, especie e tutorNome são obrigatórios',
      });
    }

    const servicosArray = Array.isArray(servicos) ? servicos : [];

    const novoPet = await petService.createPet({
      petNome,
      especie,
      raca,
      idadeMeses,
      tutorNome,
      tutorTelefone,
      servicos: servicosArray,
      proximaData,
    });

    res.status(201).json(novoPet);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar pet' });
  }
});

// GET /pets com filtros
app.get('/pets', async (req, res) => {
  try {
    const { especie, servico, data } = req.query;
    const pets = await petService.getAllPets({ especie, servico, data });
    res.json(pets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao buscar pets' });
  }
});

// PUT /pets/:id
app.put('/pets/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      petNome,
      especie,
      raca,
      idadeMeses,
      tutorNome,
      tutorTelefone,
      servicos,
      proximaData,
    } = req.body;

    if (!petNome || !especie || !tutorNome) {
      return res.status(400).json({
        error: 'Campos petNome, especie e tutorNome são obrigatórios',
      });
    }

    const servicosArray = Array.isArray(servicos) ? servicos : [];

    const petAtualizado = await petService.updatePet(id, {
      petNome,
      especie,
      raca,
      idadeMeses,
      tutorNome,
      tutorTelefone,
      servicos: servicosArray,
      proximaData,
    });

    if (!petAtualizado) {
      return res.status(404).json({ error: 'Pet não encontrado' });
    }

    res.json(petAtualizado);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao atualizar pet' });
  }
});

// DELETE /pets/:id
app.delete('/pets/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletado = await petService.deletePet(id);

    if (!deletado) {
      return res.status(404).json({ error: 'Pet não encontrado' });
    }

    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao deletar pet' });
  }
});

// POST /pets/teste
app.post('/pets/teste', async (req, res) => {
  try {
    const novoPet = await petService.createPet({
      petNome: 'Luna',
      especie: 'gato',
      raca: 'SRD',
      idadeMeses: 18,
      tutorNome: 'Ana',
      tutorTelefone: '+55 11 90000-0000',
      servicos: ['vacina'],
      proximaData: '2025-11-20',
    });

    res.status(201).json(novoPet);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro ao criar pet de teste' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
