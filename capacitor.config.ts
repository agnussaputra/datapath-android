import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.agnus.datapath',
  appName: 'DataPath',
  webDir: 'dist',
  android: {
    backgroundColor: '#F8FAFC',
  },
  plugins: {
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#F8FAFC',
    },
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#4F46E5',
    },
  },
};

export default config;
