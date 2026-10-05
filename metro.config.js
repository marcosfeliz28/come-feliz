// Learn more: https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');
const { storeStubResolver } = require('./metro.store-stubs');

const config = getDefaultConfig(__dirname);

// expo-sqlite on web loads a .wasm file.
config.resolver.assetExts.push('wasm');

// The generic food list ships as a read-only SQLite file (src/lib/genericFoods.ts).
config.resolver.assetExts.push('db');

// The Cloudflare Worker has its own package; keep it out of the app bundle.
config.resolver.blockList = [/\/server\/.*/];

// A store build does not carry «Retos y planes»' media (metro.store-stubs.js).
const storeResolver = storeStubResolver(__dirname, process.env, config.resolver.resolveRequest);
if (storeResolver) config.resolver.resolveRequest = storeResolver;

module.exports = config;
