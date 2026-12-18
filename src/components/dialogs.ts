// Browser dialogs: React Native's Alert does nothing on the web.
export const confirmAction = (message: string): boolean => window.confirm(message);
export const notify = (message: string): void => window.alert(message);
