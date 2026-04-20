const mongoose = require('mongoose');
const uri = "mongodb+srv://rachts28_db_user:rachit.1@optrafi.etlbmhv.mongodb.net/?appName=OptraFi";

async function main() {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected successfully");
    process.exit(0);
  } catch (e) {
    console.error("Connection failed", e);
    process.exit(1);
  }
}
main();
