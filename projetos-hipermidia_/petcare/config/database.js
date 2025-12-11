import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const { verbose } = sqlite3;
const sqlite = verbose();

const dbPath = path.join(__dirname, '..', 'database.sqlite');

const database = new sqlite.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err.message);
  } else {
    console.log('Conectado ao banco de dados SQLite');
    initDatabase().catch((err) =>
      console.error('Erro ao inicializar banco:', err)
    );
  }
});

async function initDatabase() {
  return new Promise((resolve, reject) => {
    database.run(
      `
      CREATE TABLE IF NOT EXISTS pets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        petNome TEXT NOT NULL,
        especie TEXT NOT NULL,
        raca TEXT,
        idadeMeses INTEGER,
        tutorNome TEXT NOT NULL,
        tutorTelefone TEXT,
        servicos TEXT,
        proximaData TEXT
      )
    `,
      (err) => {
        if (err) {
          console.error('Erro ao criar tabela pets:', err.message);
          reject(err);
        } else {
          console.log('Tabela pets criada/verificada com sucesso');
          resolve();
        }
      }
    );
  });
}

export default database;
