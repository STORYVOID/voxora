
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.voxora.app',
  appName: 'VOXORA',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
