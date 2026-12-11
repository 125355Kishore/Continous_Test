const fs = require('fs');

const mapFile = process.argv[2];
const outputFile = process.argv[3];

if (!mapFile || !outputFile) {
  console.error('Usage: node scripts/build-test-selection.js <map.json> <selection.json>');
  process.exit(1);
}

const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
const sourceExtensions = [
  '.ts', '.tsx', '.js', '.jsx', '.java', '.cs', '.py', '.css', '.scss',
  '.html', '.json',
];
const ignoredDirectories = new Set([
  'dist', 'build', 'target', 'node_modules', 'coverage', 'test-output', 'uploads',
]);

const changedSourceFiles = map.changedFiles.filter(file =>
  sourceExtensions.some(extension => file.toLowerCase().endsWith(extension)) &&
  !file.split('/').some(part => ignoredDirectories.has(part))
);

const highConfidenceEntries = map.entries.filter(entry =>
  entry.confidence === 'high' && entry.score >= 30
);

const selectedScenarios = [...new Set(
  highConfidenceEntries.map(entry => entry.scenario).filter(Boolean)
)];

const unmappedSourceFiles = map.unmappedChangedFiles.filter(file =>
  sourceExtensions.some(extension => file.toLowerCase().endsWith(extension))
);

const shouldFallbackToFullSuite =
  changedSourceFiles.length > 0 &&
  (selectedScenarios.length === 0 ||
    unmappedSourceFiles.length > 0);

const mode = changedSourceFiles.length === 0
  ? 'none'
  : shouldFallbackToFullSuite
    ? 'full'
    : 'selected';

const escapeRegex = value => [...value].map(character =>
  '.*+?^${}()|[]'.includes(character) ||
    character === String.fromCharCode(92)
    ? String.fromCharCode(92) + character
    : character
).join('').split(' ').join(String.fromCharCode(92) + 's+');

const cucumberFilter = selectedScenarios.length === 0
  ? ''
  : `(?i)(?:${selectedScenarios.map(scenario =>
    `.*${escapeRegex(scenario)}.*`
  ).join('|')})`;

const selection = {
  mode,
  changedSourceFiles,
  selectedScenarios,
  cucumberFilter,
  unmappedSourceFiles,
  mappedEntries: highConfidenceEntries,
  fallbackReason: shouldFallbackToFullSuite
    ? (selectedScenarios.length === 0
      ? 'No high-confidence application-to-test mapping was found.'
      : 'One or more changed source files could not be mapped.')
    : null,
};

fs.mkdirSync(require('path').dirname(outputFile), { recursive: true });
fs.writeFileSync(outputFile, JSON.stringify(selection, null, 2));

console.log(JSON.stringify(selection));
