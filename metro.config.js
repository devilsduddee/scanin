const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const baseConfig = getDefaultConfig(__dirname);
const config = withNativeWind(baseConfig, { input: './global.css' });

// Fix pdf-lib (nested tslib@1.14.1) Metro SDK 54 interop error on web & Android:
// redirect tslib imports from pdf-lib to tslib.es6.js instead of broken modules/index.js
const pdfLibTslibPath = path.resolve(
  __dirname,
  'node_modules/pdf-lib/node_modules/tslib/tslib.es6.js'
);
const upstreamResolveRequest = config.resolver?.resolveRequest;

config.resolver = {
  ...config.resolver,
  resolveRequest: (context, moduleName, platform) => {
    if (
      moduleName === 'tslib' &&
      context.originModulePath.includes(`${path.sep}pdf-lib${path.sep}`)
    ) {
      return {
        filePath: pdfLibTslibPath,
        type: 'sourceFile',
      };
    }
    return upstreamResolveRequest
      ? upstreamResolveRequest(context, moduleName, platform)
      : context.resolveRequest(context, moduleName, platform);
  },
};

module.exports = config;
