const { Reader } = require('@maxmind/geoip2-node');
const https = require('https');
const fs = require('fs');
const zlib = require('zlib');
const path = require('path');

const dbUrl = 'https://cdn.jsdelivr.net/npm/geolite2-city/GeoLite2-City.mmdb.gz';
const dbPath = path.join(__dirname, 'GeoLite2-City.mmdb');

function downloadDatabase() {
  return new Promise((resolve, reject) => {
    console.log('Downloading GeoLite2-City database...');
    const file = fs.createWriteStream(dbPath);
    https.get(dbUrl, (response) => {
      response.pipe(zlib.createGunzip()).pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
      file.on('error', reject);
    }).on('error', reject);
  });
}

async function main() {
  let dbExists = false;
  try { fs.accessSync(dbPath); dbExists = true; } catch (_) {}
  if (!dbExists) {
    await downloadDatabase();
    console.log('Database ready.\n');
  }

  const reader = await Reader.open(dbPath);
  const response = reader.city('152.203.246.203');

  console.log('Country :', response.country.names.en);   // United States
  console.log('City    :', response.city.names.en);      // Minneapolis
  console.log('Latitude:', response.location.latitude);  // 44.9759
  console.log('Longitude:', response.location.longitude); // -93.265
  console.log('keys:', Object.keys(response)); // ['city', 'continent', 'country', 'location', 'postal', 'registered_country', 'subdivisions']
  

}

main().catch(console.error);
