import Editor, { type OnChange, type OnMount } from '@monaco-editor/react';
import { useCallback, useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { monaco } from './monacoSetup';

export interface CodeEditorHandle {
  /** Replace all the code (Reset) as one edit that Ctrl+Z can undo. */
  replaceAll: (text: string) => void;
}

interface Props {
  /** Used as the editor model path, so each problem keeps its own undo history. */
  problemId: string;
  /**
   * Code to show when the editor opens. After that the editor owns its text and
   * reports every change through onChange. Feeding the text back in as a
   * controlled value made the wrapper replace the whole file whenever React
   * lagged a keystroke behind, which threw the cursor to the end of the file
   * and dropped keystrokes.
   */
  initialValue: string;
  onChange: (value: string) => void;
  onRun: () => void;
  onSubmit: () => void;
  /** Line to underline in red after a syntax or runtime error (1-based). */
  errorLine: number | null;
  errorMessage: string | null;
  ref?: Ref<CodeEditorHandle>;
}

const MARKER_OWNER = 'codehelper';

// A constant, so the wrapper doesn't call updateOptions on every render.
const OPTIONS: monaco.editor.IStandaloneEditorConstructionOptions = {
  fontFamily: "'Cascadia Code', 'Cascadia Mono', Consolas, 'Courier New', monospace",
  fontSize: 14,
  lineHeight: 21,
  // Show "->", "!=", "<=" as the characters you type, not merged symbols.
  fontLigatures: false,
  minimap: { enabled: false },
  tabSize: 4,
  insertSpaces: true,
  detectIndentation: false,
  scrollBeyondLastLine: false,
  automaticLayout: true,
  padding: { top: 12, bottom: 12 },
  renderLineHighlight: 'all',
  smoothScrolling: true,
  wordBasedSuggestions: 'currentDocument',
  quickSuggestions: { other: true, comments: false, strings: false },
  bracketPairColorization: { enabled: true },
  stickyScroll: { enabled: false },
  fixedOverflowWidgets: true,
  scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
};

const { MouseTargetType } = monaco.editor;

/** True for the blank space below the last line (gutter included) and the thin strip above the first. */
function isBlankArea(target: monaco.editor.IMouseTarget): boolean {
  switch (target.type) {
    case MouseTargetType.CONTENT_EMPTY:
    case MouseTargetType.GUTTER_GLYPH_MARGIN:
    case MouseTargetType.GUTTER_LINE_NUMBERS:
    case MouseTargetType.GUTTER_LINE_DECORATIONS:
      return target.detail.isAfterLines;
    default:
      return false;
  }
}

/**
 * A click in the blank space below the code normally puts the cursor at the end
 * of the file (in the gutter there, it selects the last line). That's easy to do
 * by accident in a tall editor, so a plain click there only focuses the editor and
 * leaves the cursor where it was, even if the mouse moves before it's released.
 */
function keepCursorOnBlankClicks(editor: monaco.editor.IStandaloneCodeEditor) {
  // The selections just before the editor handled the latest press, and, while a
  // press in the blank area is held, the selections to keep.
  let before: monaco.Selection[] | null = null;
  let keep: monaco.Selection[] | null = null;

  const container = editor.getContainerDomNode();
  // Capture phase, so this runs before the editor moves the cursor.
  const onPress = () => {
    before = editor.getSelections();
    keep = null;
  };
  const onRelease = () => {
    keep = null;
  };
  container.addEventListener('mousedown', onPress, true);
  window.addEventListener('pointerup', onRelease, true);
  editor.onDidDispose(() => {
    container.removeEventListener('mousedown', onPress, true);
    window.removeEventListener('pointerup', onRelease, true);
  });

  // Runs after the editor has moved the cursor for the press, before it draws it.
  editor.onMouseDown(({ event, target }) => {
    const saved = before;
    before = null;
    const plainClick = event.leftButton && !event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey;
    if (!saved || !plainClick || !isBlankArea(target)) return;
    keep = saved;
    editor.setSelections(saved);
    editor.focus();
  });

  // While the button is held, moving the mouse makes the editor select from the end of the file.
  editor.onDidChangeCursorSelection((e) => {
    if (!keep || e.source !== 'mouse') return;
    const saved = keep;
    // After the editor has finished this move, which ends by scrolling to the new
    // cursor, so it doesn't scroll to the kept one. Still before it draws.
    queueMicrotask(() => editor.setSelections(saved));
  });
}

export default function CodeEditor({ problemId, initialValue, onChange, onRun, onSubmit, errorLine, errorMessage, ref }: Props) {
  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const hasMarkers = useRef(false);
  // Keyboard shortcuts and the change listener are registered once, so read the latest callbacks from a ref.
  const callbacks = useRef({ onChange, onRun, onSubmit });
  callbacks.current = { onChange, onRun, onSubmit };

  useImperativeHandle(
    ref,
    () => ({
      replaceAll(text: string) {
        const editor = editorRef.current;
        const model = editor?.getModel();
        if (!editor || !model) return;
        editor.pushUndoStop();
        editor.executeEdits('reset', [{ range: model.getFullModelRange(), text }], [new monaco.Selection(1, 1, 1, 1)]);
        editor.pushUndoStop();
        editor.revealLine(1);
        // After the confirm dialog has closed and handed focus back to its button.
        window.setTimeout(() => editor.focus(), 0);
      },
    }),
    [],
  );

  const handleMount: OnMount = (editor, m) => {
    editorRef.current = editor;
    editor.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Quote, () => callbacks.current.onRun());
    editor.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Enter, () => callbacks.current.onSubmit());
    keepCursorOnBlankClicks(editor);
    // Preserve phone reading position and any focused navigation control.
    // An editor remount must not steal focus from visit-only draw navigation.
    if (matchMedia('(min-width: 650px)').matches && document.hasFocus() && document.activeElement===document.body) editor.focus();
    showMarker(errorLine, errorMessage);
  };

  function showMarker(line: number | null, message: string | null) {
    const model = editorRef.current?.getModel();
    if (!model) return;
    if (line !== null && line >= 1 && line <= model.getLineCount()) {
      monaco.editor.setModelMarkers(model, MARKER_OWNER, [
        {
          startLineNumber: line,
          endLineNumber: line,
          startColumn: model.getLineFirstNonWhitespaceColumn(line) || 1,
          endColumn: model.getLineMaxColumn(line),
          message: message ?? 'Error on this line',
          severity: monaco.MarkerSeverity.Error,
        },
      ]);
      hasMarkers.current = true;
      editorRef.current?.revealLineInCenterIfOutsideViewport(line);
    } else {
      monaco.editor.setModelMarkers(model, MARKER_OWNER, []);
      hasMarkers.current = false;
    }
  }

  // Stable, so the wrapper keeps one content listener instead of re-subscribing on every render.
  const handleChange: OnChange = useCallback((next) => {
    // The red underline points at old code once you start editing.
    if (hasMarkers.current) showMarker(null, null);
    callbacks.current.onChange(next ?? '');
    // showMarker only reads refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    showMarker(errorLine, errorMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [errorLine, errorMessage, problemId]);

  return (
    <Editor
      height="100%"
      path={`${problemId}.py`}
      language="python"
      theme="codehelper-dark"
      defaultValue={initialValue}
      onChange={handleChange}
      onMount={handleMount}
      loading={<div className="editor-loading">Loading editor…</div>}
      options={OPTIONS}
    />
  );
}
