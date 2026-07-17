const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'database.json');
const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');

// Ensure uploads dir exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function processBase64(base64Str, prefix) {
  if (!base64Str || typeof base64Str !== 'string') return base64Str;
  
  // Check if it looks like a base64 data URL
  if (base64Str.startsWith('data:image/')) {
    const matches = base64Str.match(/^data:image\/([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return base64Str; // Cannot parse, leave as is
    }

    let ext = matches[1];
    if (ext === 'jpeg') ext = 'jpg';
    
    const data = matches[2];
    const buffer = Buffer.from(data, 'base64');
    
    const filename = `${prefix}-${Date.now()}-${Math.round(Math.random() * 1E9)}.${ext}`;
    const filepath = path.join(UPLOADS_DIR, filename);
    
    fs.writeFileSync(filepath, buffer);
    console.log(`Converted Base64 to file: ${filename}`);
    
    return `/uploads/${filename}`;
  }
  
  return base64Str;
}

async function migrateDatabase() {
  if (!fs.existsSync(DB_PATH)) {
    console.log("Database file not found at " + DB_PATH);
    return;
  }

  // Backup original
  const backupPath = path.join(__dirname, 'data', `database-backup-before-migration-${Date.now()}.json`);
  fs.copyFileSync(DB_PATH, backupPath);
  console.log(`Backed up database to ${backupPath}`);

  // Read DB
  let dbData = fs.readFileSync(DB_PATH, 'utf8');
  let db;
  try {
    db = JSON.parse(dbData);
  } catch (err) {
    console.error("Failed to parse database.json", err);
    return;
  }

  if (!db.basts || !Array.isArray(db.basts)) {
    console.log("No valid basts array found.");
    return;
  }

  let totalMigratedImages = 0;

  // Process BASTs
  db.basts.forEach((bast, bastIdx) => {
    // Process TTD Pihak 1
    if (bast.ttdPihak1 && bast.ttdPihak1.ttdUrl) {
      const newUrl = processBase64(bast.ttdPihak1.ttdUrl, 'migrated-ttd1');
      if (newUrl !== bast.ttdPihak1.ttdUrl) {
        bast.ttdPihak1.ttdUrl = newUrl;
        totalMigratedImages++;
      }
    }
    
    // Process TTD Pihak 2
    if (bast.ttdPihak2 && bast.ttdPihak2.ttdUrl) {
      const newUrl = processBase64(bast.ttdPihak2.ttdUrl, 'migrated-ttd2');
      if (newUrl !== bast.ttdPihak2.ttdUrl) {
        bast.ttdPihak2.ttdUrl = newUrl;
        totalMigratedImages++;
      }
    }

    // Process Items
    if (bast.items && Array.isArray(bast.items)) {
      bast.items.forEach((item, itemIdx) => {
        if (item.fotos && Array.isArray(item.fotos)) {
          for (let i = 0; i < item.fotos.length; i++) {
            const newUrl = processBase64(item.fotos[i], 'migrated-item');
            if (newUrl !== item.fotos[i]) {
              item.fotos[i] = newUrl;
              totalMigratedImages++;
            }
          }
        }
      });
    }
  });

  // Save changes
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  console.log(`\nMigration complete. Replaced ${totalMigratedImages} base64 images with file paths.`);
}

migrateDatabase();
