/* global __dirname:readonly, describe:readonly, it:readonly, expect:readonly */
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';

const root = path.resolve(__dirname, '../../..');
describe('PDF package closure', () => {
  it('pins the SDK-compatible native bridge with official integrity', () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
    const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
    expect(pkg.dependencies['expo-intent-launcher']).toBe('~57.0.1');
    expect(lock.packages[''].dependencies['expo-intent-launcher']).toBe('~57.0.1');
    expect(lock.packages['node_modules/expo-intent-launcher']).toMatchObject({
      version: '57.0.1',
      resolved: 'https://registry.npmjs.org/expo-intent-launcher/-/expo-intent-launcher-57.0.1.tgz',
      integrity: 'sha512-BYiPEOUeW3AkW/uxEESbS2UBw9LasJ8Heb6A8kF9Ueh6pqrXQHMNJFHzfrOP8qZfv9G2e8CTzrtzpN5p0vH5fA==',
    });
    expect(fs.readFileSync(path.join(root, 'node_modules/expo-intent-launcher/android/src/main/AndroidManifest.xml'), 'utf8')).not.toMatch(/uses-permission/);
  });
  it('keeps the exact cc45e2f8 synthetic PDF bytes on Windows and Linux', () => {
    const fixture = fs.readFileSync(path.join(root, 'assets/library/library-fixture-v1.pdf'));
    expect(createHash('sha256').update(fixture).digest('hex')).toBe('bff96df00dc179fff1a15bda487714218dc1dcfd6dd54c45c87f07e5956a06e8');
  });
  it('registers PDF with Metro without adding a route or public entry', () => {
    expect(fs.readFileSync(path.join(root, 'metro.config.js'), 'utf8')).toContain("assetExts.push('pdf')");
    expect(fs.existsSync(path.join(root, 'src/app/library-pdf.tsx'))).toBe(false);
    expect(fs.readFileSync(path.join(root, 'src/app/diagnostics.tsx'), 'utf8')).toContain('<LibraryPdfQaButton locale=');
  });
});