const fs = require('fs');
const path = require('path');

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      processDir(fullPath);
    } else if (fullPath.endsWith('.js')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Check if it has any hardcoded IP
      if (/['"]http:\/\/192\.168\.[0-9]+\.[0-9]+[A-Za-z0-9:\/]*['"]/.test(content)) {
        console.log('Updating:', fullPath);
        
        // Calculate relative path to APIbase.js
        let relativeApiBase = path.relative(path.dirname(fullPath), 'c:/FYPSummer/FYP2Summer/APIbase').replace(/\\/g, '/');
        if (!relativeApiBase.startsWith('.')) {
          relativeApiBase = './' + relativeApiBase;
        }
        
        // If APIbase is not already imported, add it after the last import
        if (!content.includes('APIbase')) {
          const importMatch = content.match(/import .* from .*;/g);
          if (importMatch) {
            const lastImport = importMatch[importMatch.length - 1];
            content = content.replace(lastImport, lastImport + '\nimport APIbase from \'' + relativeApiBase + '\';\n');
          } else {
            content = 'import APIbase from \'' + relativeApiBase + '\';\n' + content;
          }
        }
        
        // Replace all constants
        content = content.replace(/(const|let|var)\s+(BASE_URL|API_BASE_URL|API_BASE|API_URL|BASE)\s*=\s*['"]http:\/\/192\.168\.[0-9]+\.[0-9]+.*?['"];/g, '$1 $2 = `${APIbase.BASE_URL}/api/`;');
        content = content.replace(/(const|let|var)\s+(IMAGE_BASE_URL|IMAGE_BASE)\s*=\s*['"]http:\/\/192\.168\.[0-9]+\.[0-9]+.*?['"];/g, '$1 $2 = APIbase.BASE_URL;');
        content = content.replace(/(const|let|var)\s+(BASE_URL2)\s*=\s*['"]http:\/\/192\.168\.[0-9]+\.[0-9]+.*?['"];/g, '$1 $2 = `${APIbase.BASE_URL}/api/`;');

        fs.writeFileSync(fullPath, content, 'utf8');
      }
    }
  }
}

processDir('c:/FYPSummer/FYP2Summer/Screens');
console.log('Done!');
