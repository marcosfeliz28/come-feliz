// Learn more: https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');
const { storeStubResolver } = require('./metro.store-stubs');

const config = getDefaultConfig(__dirname);

// expo-sqlite on web loads a .wasm file.
config.resolver.assetExts.push('wasm');

// The generic food list ships as a read-only SQLite file (src/lib/genericFoods.ts).
config.resolver.assetExts.push('db');

// The 3D muscle atlas is one self-contained HTML page shown in a WebView (src/components/Atlas3D.tsx).
config.resolver.assetExts.push('html');

// Synthetic bundled PDF used by the isolated Android QA reader.
config.resolver.assetExts.push('pdf');

// The Cloudflare Worker has its own package; keep it out of the app bundle.
config.resolver.blockList = [/\/server\/.*/];

// A store build does not carry the RepDB drawings and data nor the Library posters (metro.store-stubs.js).
const storeResolver = storeStubResolver(__dirname, process.env, config.resolver.resolveRequest);
if (storeResolver) config.resolver.resolveRequest = storeResolver;

module.exports = config;
