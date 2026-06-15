const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
app.use(express.json());

const url = 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);
let db, livres;

async function connectDB() {
  await client.connect();
  db = client.db('bibliotheque_livres');
  livres = db.collection('livres');
}
connectDB();


app.get('/livres', async (req, res) => {
  const data = await livres.find().toArray();
  res.json(data);
});

app.post('/livres', async (req, res) => {
  const { titre, auteur, isbn } = req.body;
  const count = await livres.countDocuments();
  const newLivre = { id: count + 1, titre, auteur, isbn, disponible: true };
  await livres.insertOne(newLivre);
  res.status(201).json(newLivre);
});


app.patch('/livres/:id/disponibilite', async (req, res) => {
  const id = parseInt(req.params.id);
  const { disponible } = req.body;
  const result = await livres.updateOne({ id }, { $set: { disponible } });
  if (result.matchedCount === 0) return res.status(404).send("Livre non trouvé");
  res.json({ message: "Disponibilité mise à jour" });
});

app.listen(3001, () => console.log("📚 livre-service sur port 3001"));
