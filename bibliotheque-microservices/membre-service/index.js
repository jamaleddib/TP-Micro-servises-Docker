const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
app.use(express.json());

const url = 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);
let db, membres;

async function connectDB() {
  await client.connect();
  db = client.db('bibliotheque_membres');
  membres = db.collection('membres');
}
connectDB();


app.get('/membres', async (req, res) => {
  const data = await membres.find().toArray();
  res.json(data);
});

app.post('/membres', async (req, res) => {
  const { nom, email } = req.body;
  const exists = await membres.findOne({ email });
  if (exists) return res.status(400).send("Email déjà utilisé");
  const count = await membres.countDocuments();
  const newMembre = { id: count + 1, nom, email, actif: true };
  await membres.insertOne(newMembre);
  res.status(201).json(newMembre);
});

app.listen(3002, () => console.log("👤 membre-service sur port 3002"));
