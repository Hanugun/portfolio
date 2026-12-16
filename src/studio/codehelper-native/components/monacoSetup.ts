// Load Monaco (the editor VS Code uses) from our own bundle instead of a CDN,
// so the app works offline. This module is only imported by CodeEditor, which
// is lazy-loaded on the problem page.
import { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/editor/editor.api';
import 'monaco-editor/languages/definitions/python/register';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';

(self as unknown as { MonacoEnvironment: unknown }).MonacoEnvironment = {
  getWorker: () => new EditorWorker(),
};

loader.config({ monaco });

monaco.editor.defineTheme('codehelper-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'comment', foreground: '6f7a90', fontStyle: 'italic' },
    { token: 'keyword', foreground: 'c39bff' },
    { token: 'string', foreground: '9fdba5' },
    { token: 'number', foreground: 'f5c27a' },
  ],
  colors: {
    'editor.background': '#0e131c',
    'editor.lineHighlightBackground': '#151c29',
    'editor.lineHighlightBorder': '#00000000',
    'editorLineNumber.foreground': '#465064',
    'editorLineNumber.activeForeground': '#b9c1d1',
    'editorGutter.background': '#0e131c',
    'editor.selectionBackground': '#2b3d63',
    'editor.inactiveSelectionBackground': '#222e47',
    'editorCursor.foreground': '#86a8ff',
    'editorIndentGuide.background1': '#1b2232',
    'editorIndentGuide.activeBackground1': '#2c3650',
    'editorWidget.background': '#151b27',
    'editorWidget.border': '#273044',
    'scrollbarSlider.background': '#2a334566',
    'scrollbarSlider.hoverBackground': '#36415a99',
  },
});

export { monaco };
