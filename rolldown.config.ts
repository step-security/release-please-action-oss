import { readFileSync } from 'node:fs';
import { defineConfig, type Plugin } from 'rolldown';
import { replacePlugin } from 'rolldown/plugins';

// The bundle reads these templates from dist/ at runtime (see replacePlugin below).
// The `1` suffix keeps the two packages' identically named files apart.
function copyTemplatesPlugin(): Plugin {
  const sources = [
    { pkg: 'conventional-changelog-writer', suffix: '' },
    { pkg: 'conventional-changelog-conventionalcommits', suffix: '1' },
  ];

  return {
    name: 'copy-templates',
    generateBundle() {
      for (const { pkg, suffix } of sources) {
        for (const name of ['commit', 'footer', 'header', 'template']) {
          this.emitFile({
            type: 'asset',
            fileName: `${name}${suffix}.hbs`,
            source: readFileSync(`node_modules/${pkg}/templates/${name}.hbs`, 'utf8'),
          });
        }
      }
    },
  };
}

export default defineConfig({
  input: 'src/index.ts',
  output: {
    // Shim globals in esm bundle
    banner: `
import * as shimPath from "path";
import { fileURLToPath } from "node:url";

const getFilename = () => fileURLToPath(import.meta.url);
const getDirname = () => shimPath.dirname(getFilename());

export const __dirname = /* @__PURE__ */ getDirname();
export const __filename = /* @__PURE__ */ getFilename();
    `,
    cleanDir: false,
    dir: 'dist',
    format: 'esm',
    sourcemap: true,
  },
  platform: 'node',
  plugins: [
    // Hack to handle conventional-changelog-writer reading files at runtime
    // Can be resolved by updating to v8.4.0 or higher in release-please itself
    replacePlugin(
      {
        "join(__dirname, 'templates/commit.hbs')": "join(__dirname, 'commit.hbs')",
        "join(__dirname, 'templates/footer.hbs')": "join(__dirname, 'footer.hbs')",
        "join(__dirname, 'templates/header.hbs')": "join(__dirname, 'header.hbs')",
        "join(__dirname, 'templates/template.hbs')": "join(__dirname, 'template.hbs')",
        //
        'resolve(__dirname, "./templates/commit.hbs")': "resolve(__dirname, 'commit1.hbs')",
        'resolve(__dirname, "./templates/footer.hbs")': "resolve(__dirname, 'footer1.hbs')",
        'resolve(__dirname, "./templates/header.hbs")': "resolve(__dirname, 'header1.hbs')",
        'resolve(__dirname, "./templates/template.hbs")': "resolve(__dirname, 'template1.hbs')",
        "resolve(__dirname, './templates/commit.hbs')": "resolve(__dirname, 'commit1.hbs')",
        "resolve(__dirname, './templates/footer.hbs')": "resolve(__dirname, 'footer1.hbs')",
        "resolve(__dirname, './templates/header.hbs')": "resolve(__dirname, 'header1.hbs')",
        "resolve(__dirname, './templates/template.hbs')": "resolve(__dirname, 'template1.hbs')",
        "'../../../templates/commit.hbs'": "'commit1.hbs'",
        "'../../../templates/footer.hbs'": "'footer1.hbs'",
        "'../../../templates/header.hbs'": "'header1.hbs'",
        "'../../../templates/template.hbs'": "'template1.hbs'",
      },
      {
        delimiters: ['', ''],
      },
    ),
    copyTemplatesPlugin(),
  ],
  tsconfig: './tsconfig.app.json',
});
