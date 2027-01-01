import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'com.sonora.academy',
  appName: 'SONORA',
  webDir: 'out',
  server: { androidScheme: 'https' },
  plugins: { SplashScreen: { launchShowDuration: 800, backgroundColor: '#08090C' } },
};
export default config;
