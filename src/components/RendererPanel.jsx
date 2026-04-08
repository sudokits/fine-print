import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import { CodeBlock } from './markdown/CodeBlock';
import { MermaidBlock } from './markdown/MermaidBlock';
import { TableWrapper } from './markdown/TableWrapper';
import { TaskListItem } from './markdown/TaskListItem';

const languageFromClassName = (className = '') => {
  const match = className.match(/language-([a-zA-Z0-9_-]+)/);
  return match?.[1]?.toLowerCase() ?? '';
};

const extractRawText = (node) => {
  if (!node) {
    return '';
  }

  if (typeof node.value === 'string') {
    return node.value;
  }

  if (Array.isArray(node.children)) {
    return node.children.map((child) => extractRawText(child)).join('');
  }

  return '';
};

const countWords = (text) => {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
};

export const RendererPanel = ({ content, showWordCount, themeMode, syntaxTheme }) => {
  const wordCount = useMemo(() => countWords(content), [content]);

  const markdownComponents = useMemo(() => {
    return {
      pre: ({ node, children }) => {
        const codeNode = node?.children?.[0];
        const className = Array.isArray(codeNode?.properties?.className)
          ? codeNode.properties.className.join(' ')
          : codeNode?.properties?.className || '';
        const language = languageFromClassName(className);
        const rawCode = extractRawText(codeNode).replace(/\n$/, '');

        if (language === 'mermaid') {
          return <MermaidBlock chart={rawCode} mode={themeMode} />;
        }

        return (
          <CodeBlock language={language} rawCode={rawCode}>
            {children}
          </CodeBlock>
        );
      },
      table: ({ children, ...props }) => {
        return (
          <TableWrapper>
            <table {...props}>{children}</table>
          </TableWrapper>
        );
      },
      li: (props) => <TaskListItem {...props} />,
      img: ({ src = '', alt = '', ...props }) => {
        return (
          <figure className="md-image-figure">
            <img src={src} alt={alt} loading="lazy" {...props} />
            {alt ? <figcaption>{alt}</figcaption> : null}
          </figure>
        );
      },
    };
  }, [themeMode]);

  return (
    <div className={`renderer-panel syntax-theme-${syntaxTheme}`}>
      {showWordCount ? <div className="renderer-word-count">{wordCount} words</div> : null}
      <article className="markdown-renderer">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex, rehypeHighlight]}
          components={markdownComponents}
        >
          {content}
        </ReactMarkdown>
      </article>
    </div>
  );
};
