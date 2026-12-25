const { withProjectBuildGradle } = require('expo/config-plugins');

/**
 * Sets an explicit AGP 8/9+ namespace on `react-native-razorpay` only,
 * leaving `:expo` and all other Expo/RN modules untouched.
 */
module.exports = function withRazorpayNamespaceFix(config) {
  return withProjectBuildGradle(config, (cfg) => {
    const contents = cfg.modResults.contents;
    if (!contents.includes('withRazorpayNamespaceFix')) {
      cfg.modResults.contents =
        contents +
        `
// Added by withRazorpayNamespaceFix for AGP 8/9+ compatibility
subprojects { subproject ->
  if (subproject.name.toLowerCase().contains('razorpay')) {
    subproject.plugins.withId('com.android.library') {
      if (subproject.android.namespace == null) {
        subproject.android.namespace = 'com.razorpay.rn'
      }
    }
  }
}
`;
    }
    return cfg;
  });
};
