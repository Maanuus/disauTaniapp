const { withGradleProperties } = require('expo/config-plugins');

// shortcut: se desactiva R8 porque, con él, WorkManager (expo-background-task)
// queda sin constructor y la app se cierra al abrir. Subir cuando haya reglas keep para WorkManager.
module.exports = (config) =>
  withGradleProperties(config, (c) => {
    c.modResults = c.modResults.filter(
      (p) =>
        !(
          p.type === 'property' &&
          p.key === 'android.enableMinifyInReleaseBuilds'
        ),
    );
    c.modResults.push({
      type: 'property',
      key: 'android.enableMinifyInReleaseBuilds',
      value: 'false',
    });
    return c;
  });
