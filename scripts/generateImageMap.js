const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, '../assets/images/cards');
const outputFile = path.join(imagesDir, 'index.js');

const files = fs.readdirSync(imagesDir).filter(file => file.endsWith('.png') || file.endsWith('.webp'));

const importStatements = files.map(file => {
  const variableName = file.replace(/[-.]/g, '_');
  return `const ${variableName} = require('./${file}');`;
});

const exportStatements = files.map(file => {
  const variableName = file.replace(/[-.]/g, '_');
  return `'${file}': ${variableName},`;
});

const fileContent = `
${importStatements.join('\n')}

export default {
  ${exportStatements.join('\n  ')}
};
`;

fs.writeFileSync(outputFile, fileContent);
console.log(`Generated image map with ${files.length} images.`);
