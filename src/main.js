import { createApp } from 'vue';
import App from './App.vue';

// Self-hosted fonts (no third-party requests on page load).
import '@fontsource/anton/400.css';
import '@fontsource/source-sans-3/400.css';
import '@fontsource/source-sans-3/700.css';
import '@fontsource/libre-caslon-display/400.css';
import '@fontsource/libre-caslon-text/400.css';
import '@fontsource/libre-caslon-text/400-italic.css';
import '@fontsource/libre-caslon-text/700.css';
import '@fontsource/unifrakturmaguntia/400.css';

import './main.css';
import './themes/editions.css';

createApp(App).mount('#app');
