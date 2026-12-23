import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kuci.alchemyhouse',
  appName: '酷词炼金屋',
  webDir: 'dist',
  backgroundColor: '#FFF8EC',
  ios: {
    contentInset: 'never',
    backgroundColor: '#FFF8EC',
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
