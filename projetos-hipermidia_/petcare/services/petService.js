import db from '../config/database.js';

class PetService {
    // cadastrar um novo pet no banco
    async createPet(pet) {
        const {
            petNome,
            especie,
            raca,
            idadeMeses,
            tutorNome,
            tutorTelefone,
            servicos,
            proximaData,
        } = pet;

        const sql = `
      INSERT INTO pets
      (petNome, especie, raca, idadeMeses, tutorNome, tutorTelefone, servicos, proximaData)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

        // salva o array de serviços como string JSON
        const servicosStr = JSON.stringify(servicos || []);

        const result = await new Promise((resolve, reject) => {
            db.run(
                sql,
                [petNome, especie, raca, idadeMeses, tutorNome, tutorTelefone, servicosStr, proximaData],
                function (err) {
                    if (err) reject(err);
                    else resolve(this); // this.lastID = id gerado
                }
            );
        });

        return { id: result.lastID, ...pet };
    }

    // buscar todos os pets
async getAllPets(filtros = {}) {
  const { especie, servico, data } = filtros;

  let sql = 'SELECT * FROM pets';
  const params = [];
  const condicoes = [];

  if (especie) {
    condicoes.push('especie = ?');
    params.push(especie);
  }

  if (servico) {
    condicoes.push('servicos LIKE ?');
    params.push(`%${servico}%`);
  }

  if (data) {
    condicoes.push('proximaData = ?');
    params.push(data);
  }

  if (condicoes.length > 0) {
    sql += ' WHERE ' + condicoes.join(' AND ');
  }



  return await new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else {
        const pets = rows.map((row) => ({
          ...row,
          servicos: row.servicos ? JSON.parse(row.servicos) : [],
        }));
        resolve(pets);
      }
    });
  });
}





    async getPetById(id) {
        const sql = 'SELECT * FROM pets WHERE id = ?';

        return await new Promise((resolve, reject) => {
            db.get(sql, [id], (err, row) => {
                if (err) reject(err);
                else if (!row) resolve(null);
                else {
                    resolve({
                        ...row,
                        servicos: row.servicos ? JSON.parse(row.servicos) : [],
                    });
                }
            });
        });
    }


    async updatePet(id, pet) {
        const {
            petNome,
            especie,
            raca,
            idadeMeses,
            tutorNome,
            tutorTelefone,
            servicos,
            proximaData,
        } = pet;

        const sql = `
      UPDATE pets
      SET petNome = ?, especie = ?, raca = ?, idadeMeses = ?, tutorNome = ?, tutorTelefone = ?, servicos = ?, proximaData = ?
      WHERE id = ?
    `;

        const servicosStr = JSON.stringify(servicos || []);

        const result = await new Promise((resolve, reject) => {
            db.run(
                sql,
                [petNome, especie, raca, idadeMeses, tutorNome, tutorTelefone, servicosStr, proximaData, id],
                function (err) {
                    if (err) reject(err);
                    else resolve(this); // this.changes = quantas linhas foram alteradas
                }
            );
        });

        if (result.changes === 0) {
            return null; // id não encontrado
        }

        return { id, ...pet };
    }



    async deletePet(id) {
        const sql = 'DELETE FROM pets WHERE id = ?';

        const result = await new Promise((resolve, reject) => {
            db.run(sql, [id], function (err) {
                if (err) reject(err);
                else resolve(this); // this.changes = quantas linhas foram apagadas
            });
        });

        return result.changes > 0; // true se apagou, false se não achou
    }





}

export default new PetService();
