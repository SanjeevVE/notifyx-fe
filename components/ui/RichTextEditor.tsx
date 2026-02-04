'use client';

import React, { useMemo, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import 'react-quill/dist/quill.snow.css';

// Dynamic import for react-quill to avoid SSR issues
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
  loading: () => (
    <div className="h-64 border border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center">
      <span className="text-gray-500">Loading editor...</span>
    </div>
  ),
});

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  minHeight?: number;
  showVariables?: boolean;
  availableVariables?: string[];
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Write your email content here...',
  className = '',
  minHeight = 300,
  showVariables = true,
  availableVariables = ['first_name', 'last_name', 'full_name', 'email', 'company', 'unsubscribe_link'],
}) => {
  const quillRef = useRef<any>(null);

  // Quill modules configuration
  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': [] }, { 'background': [] }],
        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
        [{ 'indent': '-1' }, { 'indent': '+1' }],
        [{ 'align': [] }],
        ['link', 'image'],
        ['blockquote', 'code-block'],
        ['clean'],
      ],
    },
    clipboard: {
      matchVisual: false,
    },
  }), []);

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'list', 'bullet', 'indent',
    'align',
    'link', 'image',
    'blockquote', 'code-block',
  ];

  const insertVariable = useCallback((variable: string) => {
    const quill = quillRef.current?.getEditor();
    if (quill) {
      const range = quill.getSelection(true);
      const variableText = `{{${variable}}}`;
      quill.insertText(range.index, variableText);
      quill.setSelection(range.index + variableText.length);
    }
  }, []);

  return (
    <div className={`rich-text-editor ${className}`}>
      {/* Variable Insertion Bar */}
      {showVariables && (
        <div className="mb-2 p-2 bg-gray-50 border border-gray-200 rounded-t-lg">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-gray-500 font-medium">Insert variable:</span>
            {availableVariables.map((variable) => (
              <button
                key={variable}
                type="button"
                onClick={() => insertVariable(variable)}
                className="px-2 py-0.5 text-xs bg-primary-100 text-primary-700 rounded hover:bg-primary-200 transition-colors font-mono"
              >
                {`{{${variable}}}`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Editor */}
      <div
        className="quill-wrapper"
        style={{ '--editor-min-height': `${minHeight}px` } as React.CSSProperties}
      >
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={value}
          onChange={onChange}
          modules={modules}
          formats={formats}
          placeholder={placeholder}
        />
      </div>

      {/* Custom styles for Quill */}
      <style jsx global>{`
        .quill-wrapper .ql-container {
          min-height: var(--editor-min-height, 300px);
          font-size: 14px;
          font-family: inherit;
        }

        .quill-wrapper .ql-editor {
          min-height: var(--editor-min-height, 300px);
        }

        .quill-wrapper .ql-toolbar {
          border-top-left-radius: ${showVariables ? '0' : '0.5rem'};
          border-top-right-radius: ${showVariables ? '0' : '0.5rem'};
          background-color: #f9fafb;
          border-color: #e5e7eb;
        }

        .quill-wrapper .ql-container {
          border-bottom-left-radius: 0.5rem;
          border-bottom-right-radius: 0.5rem;
          border-color: #e5e7eb;
        }

        .quill-wrapper .ql-editor.ql-blank::before {
          color: #9ca3af;
          font-style: normal;
        }

        .quill-wrapper .ql-snow .ql-picker {
          color: #374151;
        }

        .quill-wrapper .ql-snow .ql-stroke {
          stroke: #6b7280;
        }

        .quill-wrapper .ql-snow .ql-fill {
          fill: #6b7280;
        }

        .quill-wrapper .ql-snow button:hover .ql-stroke,
        .quill-wrapper .ql-snow .ql-picker-label:hover .ql-stroke {
          stroke: #4f46e5;
        }

        .quill-wrapper .ql-snow button:hover .ql-fill,
        .quill-wrapper .ql-snow .ql-picker-label:hover .ql-fill {
          fill: #4f46e5;
        }

        .quill-wrapper .ql-snow button.ql-active .ql-stroke {
          stroke: #4f46e5;
        }

        .quill-wrapper .ql-snow button.ql-active .ql-fill {
          fill: #4f46e5;
        }
      `}</style>
    </div>
  );
};

export default RichTextEditor;
