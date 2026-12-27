// Sabit Central Application & Release Configuration
// Single source of truth for verified links, release assets, and scientific attributions.

export interface AppConfig {
  appName: string;
  version: string;
  edition: string;
  githubRepoUrl: string;
  githubReleasesUrl: string;
  windowsInstallerUrl: string;
  windowsInstallerFilename: string;
  installerSizeLabel: string;
  installerSha256: string;
  installerArch: string;
  lunarDataCredit: string;
}

const env = import.meta.env;

export const APP_CONFIG: AppConfig = {
  appName: 'Sabit',
  version: env.VITE_SABIT_VERSION || '1.3.0',
  edition: env.VITE_SABIT_EDITION || 'HILAL-DETECT V2 & ASCOM',
  githubRepoUrl: env.VITE_SABIT_GITHUB_REPO_URL || 'https://github.com/MauludyZhrn/Sabit',
  githubReleasesUrl: env.VITE_SABIT_GITHUB_RELEASES_URL || 'https://github.com/MauludyZhrn/Sabit/releases/latest',
  windowsInstallerUrl:
    env.VITE_SABIT_WINDOWS_INSTALLER_URL ||
    'https://github.com/MauludyZhrn/Sabit/releases/latest/download/Sabit-Setup-v1.3.0-x64.exe',
  windowsInstallerFilename: env.VITE_SABIT_WINDOWS_INSTALLER_FILENAME || 'Sabit-Setup-v1.3.0-x64.exe',
  installerSizeLabel: env.VITE_SABIT_INSTALLER_SIZE || '60.8 MB',
  installerSha256:
    env.VITE_SABIT_INSTALLER_SHA256 ||
    'DD445965540E4810BD6A1DFFCDF0E78EA5B201BEE52D59F78AC2D6D7378DF520',
  installerArch: 'Windows 10 / 11 (64-bit)',
  lunarDataCredit: 'NASA/GSFC/Arizona State University — LRO/LOLA (CGI Moon Kit)'
};
