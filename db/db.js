const mongoose = require("mongoose");
const db = async () => {
  try {
    // Conexión "estándar" (sin +srv) para evitar la resolución DNS SRV/TXT,
    // que falla en redes donde Node no puede leer el DNS del sistema correctamente.
    // Hosts y replicaSet obtenidos desde los registros SRV/TXT reales de Atlas;
    // si Atlas rota los nodos del cluster, regenera este string desde "Connect" > "Standard connection string".
    const uri =
      "mongodb://jhonsmosqueraocampo:2QfJm_KLz8YK5y@ac-wvnzz91-shard-00-00.dhdzvm0.mongodb.net:27017,ac-wvnzz91-shard-00-01.dhdzvm0.mongodb.net:27017,ac-wvnzz91-shard-00-02.dhdzvm0.mongodb.net:27017/manuela?ssl=true&replicaSet=atlas-a7ig4j-shard-0&authSource=admin&retryWrites=true&w=majority&appName=Cluster0";
    // const uri = 'mongodb://127.0.0.1:27017/vck'
    await mongoose.connect(uri);
    console.log('Conectado a la base de datos');
  } catch (error) {
    console.error('Error al conectar a la base de datos:', error);
    throw new Error('No se ha establecido la conexión');
  }
};

module.exports = {
    db
}