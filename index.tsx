
import { AppRegistry } from 'react-native';
import App from './App';

const appName = 'FocusFlow';

AppRegistry.registerComponent(appName, () => App);

if (typeof document !== 'undefined') {
  AppRegistry.runApplication(appName, {
    rootTag: document.getElementById('root'),
  });
}
