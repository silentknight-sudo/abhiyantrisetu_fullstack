// Pins the Firebase Android BoM. The default from @react-native-firebase (35.x) ships
// firebase-auth built with Kotlin 2.4, newer than the Kotlin 2.2 this React Native uses.
// BoM 34.15.0 has firebase-auth 24.1.0 (Kotlin 2.0). Raise this when React Native moves on.
const { withProjectBuildGradle } = require('expo/config-plugins');

const BOM = '34.15.0';
const MARK = '// setu: firebase bom';

module.exports = function withFirebaseBom(config) {
  return withProjectBuildGradle(config, (cfg) => {
    if (!cfg.modResults.contents.includes(MARK)) {
      cfg.modResults.contents += `
${MARK}
ext {
  set('react-native', [versions: [firebase: [bom: '${BOM}']]])
}
`;
    }
    return cfg;
  });
};
