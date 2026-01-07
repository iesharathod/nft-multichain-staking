const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(process.cwd(), 'data', 'solana_stakes.json');
const DATA_DIR = path.join(process.cwd(), 'data');

function ensureDB() {
    if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR);
    }
    if (!fs.existsSync(DB_PATH)) {
        fs.writeFileSync(DB_PATH, JSON.stringify({ stakers: {} }, null, 2));
    }
}

function getDB() {
    ensureDB();
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
}

function saveDB(data) {
    ensureDB();
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

module.exports = {
    getDB,
    saveDB
};
