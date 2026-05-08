try {
  const plugin = require('react-native-worklets/plugin');
  console.log('Plugin found:', plugin);
} catch (e) {
  console.error('Plugin NOT found:', e.message);
}
