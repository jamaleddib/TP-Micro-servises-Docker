const express = require('express');
const { MongoClient } = require('mongodb');
const axios = require('axios');

const app = express();
app.use(express.json());

const url = 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);
let db, emprunts;

const LIVRE_SERVICE = 'http://localhost:3001';
const MEMBRE_SERVICE = 'http://localhost:3002';

async function connectDB() {
  await client.connect();
  db = client.db('bibliotheque_emprunts');
  emprunts = db.collection('emprunts');
}
connectDB();


app.post('/emprunts', async (req, res) => {
  const { idMembre, idLivre } = req.body;

  
  const membre = await axios.get(`${MEMBRE_SERVICE}/membres/${idMembre}`).then(r => r.data).catch(() => null);
  if (!membre) return res.status(404).send("Membre inexistant");
  if (!membre.actif) return res.status(400).send("Membre inactif");


  const livre = await axios.get(`${LIVRE_SERVICE}/livres/${idLivre}`).then(r => r.data).catch(() => null);
  if (!livre) return res.status(404).send("Livre inexistant");
  if (!livre.disponible) return res.status(400).send("Livre non disponible");

  
  const count = await emprunts.countDocuments();
  const newEmprunt = {
    id: count + 1,
    idMembre,
    idLivre,
    nomMembre: membre.nom,
    titreLivre: livre.titre,
    dateEmprunt: new Date().toISOString(),
    dateRetour: null,
    retourne: false
  };
  await emprunts.insertOne(newEmprunt);

  
  await axios.patch(`${LIVRE_SERVICE}/livres/${idLivre}/disponibilite`, { disponible: false });

  res.status(201).json(newEmprunt);
});

app.listen(3003, () => console.log("📖 emprunt-service sur port 3003"));
