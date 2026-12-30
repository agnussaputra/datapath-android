import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.agnus.datapath',
  appName: 'DataPath',
  webDir: 'dist',
  android: {
    backgroundColor: '#FAF9F6',
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#FAF9F6',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#181818',
    },
  },
};

export default config;
