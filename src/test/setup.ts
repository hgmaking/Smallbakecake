import '@testing-library/jest-dom/vitest';

// jsdom doesn't implement scrolling.
if (typeof window !== 'undefined') window.scrollTo = () => {};
