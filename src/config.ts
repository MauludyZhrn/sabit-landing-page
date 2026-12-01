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
  version: env.VITE_SABIT_VERSION || '1.2.2',
  edition: env.VITE_SABIT_EDITION || 'HILAL-DETECT V2 & ASCOM',
  githubRepoUrl: env.VITE_SABIT_GITHUB_REPO_URL || 'https://github.com/MauludyZhrn/Sabit',
  githubReleasesUrl: env.VITE_SABIT_GITHUB_RELEASES_URL || 'https://github.com/MauludyZhrn/Sabit/releases/latest',
  windowsInstallerUrl:
    env.VITE_SABIT_WINDOWS_INSTALLER_URL ||
    'https://github.com/MauludyZhrn/Sabit/releases/latest/download/Sabit-Setup-v1.2.2-x64.exe',
  windowsInstallerFilename: env.VITE_SABIT_WINDOWS_INSTALLER_FILENAME || 'Sabit-Setup-v1.2.2-x64.exe',
  installerSizeLabel: env.VITE_SABIT_INSTALLER_SIZE || '70.2 MB',
  installerSha256:
    env.VITE_SABIT_INSTALLER_SHA256 ||
    '5FFE248EFDFC229A5D6D97A65AD594D7F2A964AE05104E7CCEB984034DABAC99',
  installerArch: 'Windows 10 / 11 (64-bit)',
  lunarDataCredit: 'NASA/GSFC/Arizona State University — LRO/LOLA (CGI Moon Kit)'
};
