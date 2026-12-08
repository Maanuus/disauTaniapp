const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Migraciones de Drizzle (.sql) importables como texto.
config.resolver.sourceExts.push('sql');

module.exports = config;
