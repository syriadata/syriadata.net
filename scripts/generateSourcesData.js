const dotenv = require('dotenv');
const { fetchSourcesFromSheet } = require('../src/lib/sheets');
const { applyDirectoryUpdates } = require('./applyDirectoryUpdates');
const fs = require('fs/promises');
const path = require('path');

dotenv.config({ quiet: true });

async function generateSourcesData() {
  const credentials = ['GOOGLE_SHEET_ID', 'GOOGLE_SERVICE_ACCOUNT_EMAIL', 'GOOGLE_PRIVATE_KEY'];
  if (credentials.every(name => !process.env[name])) {
    console.log('Using the checked-in public guide catalog.');
    return;
  }

  try {
    const sources = applyDirectoryUpdates(await fetchSourcesFromSheet());
    await fs.mkdir(path.join(process.cwd(), 'src', 'data'), { recursive: true });

    await fs.writeFile(
      path.join(process.cwd(), 'src', 'data', 'guide-sources.json'),
      JSON.stringify(sources, null, 2) + "\n"
    );

    console.log('Sources data generated successfully!');
  } catch (error) {
    console.error('Could not refresh the guide catalog.', error instanceof Error ? error.message : 'Unknown error');
    process.exit(1);
  }
}

generateSourcesData();
