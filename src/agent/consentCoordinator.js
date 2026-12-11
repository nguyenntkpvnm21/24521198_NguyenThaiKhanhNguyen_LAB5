export function createConsentCoordinator() {
  return { requestConsent: async () => undefined, answer() {}, invalidate() {}, dispose() {} };
}
