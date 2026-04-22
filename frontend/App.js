import 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';
import AppNavigator from './navigation/AppNavigator';
import ErrorBoundary from './utils/ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <AppNavigator />
    </ErrorBoundary>
  );
}

registerRootComponent(App);