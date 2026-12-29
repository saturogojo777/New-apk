export function useSafeArea() {
  // CSS env(safe-area-inset-*) handles it; hook reserved for future measurements
  return {
    top: 'env(safe-area-inset-top)',
    bottom: 'env(safe-area-inset-bottom)'
  };
}
