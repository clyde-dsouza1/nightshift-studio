import React from 'react';import {createRoot} from 'react-dom/client';import {Toaster} from 'sonner';
import '@fontsource/nunito/400.css';import '@fontsource/nunito/600.css';import '@fontsource/nunito/700.css';import '@fontsource/quicksand/700.css';import './styles.css';
import {StudioProvider} from './lib/studio/store';import {Shell} from './components/studio/Shell';import {createDesktopAdapter} from './lib/studio/repo';
import {StartupAnimation} from './components/studio/StartupAnimation';
createRoot(document.getElementById('root')).render(<StudioProvider adapterFactory={createDesktopAdapter}><Shell/><StartupAnimation/><Toaster theme="dark" position="bottom-center"/></StudioProvider>);
import './gesture.css';
import './field-notes.css';

import './headquarters.css';
import './conversation.css';
import './undertow.css';
