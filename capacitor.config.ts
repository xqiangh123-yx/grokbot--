import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kuci.alchemyhouse',
  appName: '酷词炼金屋',
  webDir: 'dist',
  backgroundColor: '#141026',
  ios: {
    contentInset: 'never',
    backgroundColor: '#141026',
    preferredContentMode: 'mobile',
    scheme: 'KuciAlchemyHouse'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0
    }
  }
};

export default config;
