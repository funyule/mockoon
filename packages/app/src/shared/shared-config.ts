import { defaultMaxTransactionLogs } from '@mockoon/commons';

const appVersion: string = require('../../package.json').version;

/**
 * Share config between main and renderer processes
 * Shouldn't be imported directly, use each Config file instead
 *
 * @param options
 * @returns
 */
export const SharedConfig = (options: {
  websiteUrl: string;
  defaultApiUrl: string;
  isWeb?: boolean;
}) => {
  const docsUrl = `${options.websiteUrl}docs/latest/`;

  return {
    isWeb: options.isWeb,
    appVersion,
    remoteConfigDefaults: {
      dataRefreshInterval: 300_000 // 5 minutes
    },
    websiteUrl: options.websiteUrl,
    defaultApiUrl: options.defaultApiUrl,
    githubBinaryURL: 'https://github.com/mockoon/mockoon/releases/download/',
    latestReleaseDataURL: `${options.defaultApiUrl}releases/desktop/stable.json`,
    changelogMarkdownURL: `${options.websiteUrl}desktop-changelogs-markdown/`,
    releasePublicURL: `${options.websiteUrl}releases/`,
    docs: {
      adminApi: `${docsUrl}admin-api/overview/`
    },
    proPlansURL: `${options.websiteUrl}pro/`,
    maxPromptLength: 500,
    defaultMaxLogsPerEnvironment: defaultMaxTransactionLogs,
    maxLogsPerEnvironmentLimit: 1_000,
    defaultMainMenuSize: 150,
    defaultSecondaryMenuSize: 200,
    storageSaveDelay: 1000, // ms
    fileReWatchDelay: 3000 // ms
  };
};
