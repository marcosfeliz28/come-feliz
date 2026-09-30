// Learn more: https://docs.expo.dev/guides/customizing-metro/
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// expo-sqlite on web loads a .wasm file.
config.resolver.assetExts.push('wasm');

// The Cloudflare Worker has its own package; keep it out of the app bundle.
config.resolver.blockList = [/\/server\/.*/];

module.exports = config;
