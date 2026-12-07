/// <reference types="jest" />
/*
 * The Electron fuses of the Central (security audit of 7 December 2026, point 66): the configuration file that
 * coach-app/scripts/flip-fuses.mjs applies. @electron/fuses is not installed in this repository, so the script itself
 * is not run here; its mapping is checked against the config as text.
 */
/* eslint-disable @typescript-eslint/no-require-imports -- Node built-ins; the app's tsconfig has no Node types */
const { readFileSync } = require('node:fs') as { readFileSync(p: string, enc: string): string };
const { join } = require('node:path') as { join(...p: string[]): string };

const read = (rel: string) => readFileSync(join(process.cwd(), 'coach-app', rel), 'utf8');
const config = JSON.parse(read('scripts/fuses.config.json')) as { strictlyRequireAllFuses: boolean; fuses: Record<string, boolean> };

describe('Central: Electron fuses', () => {
  it('turns off running the exe as Node, NODE_OPTIONS and the Node inspector, and only loads the app from the asar', () => {
    expect(config.fuses).toMatchObject({
      runAsNode: false,
      enableNodeOptionsEnvironmentVariable: false,
      enableNodeCliInspectArguments: false,
      onlyLoadAppFromAsar: true,
      enableCookieEncryption: true,
    });
  });

  it('keeps the file-protocol privileges the window needs (it loads index.html with loadFile)', () => {
    expect(config.fuses.grantFileProtocolExtraPrivileges).toBe(true);
    expect(read('src/main.ts')).toContain("win.loadFile(path.join(__dirname, 'renderer', 'index.html'))");
  });

  it('sets every fuse explicitly, and the script knows each one', () => {
    expect(config.strictlyRequireAllFuses).toBe(true);
    const script = read('scripts/flip-fuses.mjs');
    for (const key of Object.keys(config.fuses)) expect(script).toContain(`${key}: FuseV1Options.`);
    expect(script).toContain('@electron/fuses');
  });

  it('is wired into the packaging scripts, without making the plain packaging need the dependency', () => {
    const pkg = JSON.parse(read('package.json')) as { scripts: Record<string, string>; dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
    expect(pkg.scripts['package:win:secure']).toBe('npm run package:win && npm run fuses:win');
    expect(pkg.scripts['fuses:win']).toContain('flip-fuses.mjs');
    expect(pkg.scripts['package:win']).not.toContain('fuses');
    // The script is not packaged into the program.
    expect(pkg.scripts['package:win']).toContain('--ignore=^/scripts');
    expect({ ...pkg.dependencies, ...pkg.devDependencies }['@electron/fuses']).toBeUndefined();
  });

  it('never uses a child Node process, which RunAsNode off would break', () => {
    for (const file of ['src/main.ts', 'src/assistantMain.ts']) {
      expect(read(file)).not.toMatch(/child_process|ELECTRON_RUN_AS_NODE|utilityProcess/);
    }
  });
});
