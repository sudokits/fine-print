export const defaultMarkdown = `# Fine Print

Most markdown editors optimize speed. Fine Print optimizes atmosphere.

## Why It Feels Different

Every heading and paragraph follows a strict rhythm, so long-form reading feels deliberate instead of rushed.[^1]

> Beautiful rendering is not decoration. It is readability with intent.

### Lists and Tasks

- Editorial polish over feature sprawl
- Typography first, tooling second
- Subtle controls that stay out of the way

- [x] Draft complete
- [x] Typographic scale tuned
- [ ] Final review pass

### Inline and Block Code

Use inline code like \`const rhythm = true\` when needed.

\`\`\`javascript
function makeFinePrint(title) {
  const style = ['quiet', 'precise', 'readable'];
  return \`\${title}: \${style.join(' / ')}\`;
}

console.log(makeFinePrint('Renderer'));
\`\`\`

\`\`\`mermaid
graph TD
  A[Markdown] --> B[react-markdown]
  B --> C[Theme Variables]
  C --> D[Rendered Artifact]
\`\`\`

### Table Rhythm

| Element | Purpose | Tone |
| --- | --- | --- |
| Headings | Hierarchy | Crisp |
| Body text | Narrative flow | Calm |
| Code blocks | Technical detail | Structured |

### Math and Notes

Inline math works: $e^{i\\pi} + 1 = 0$.

$$
\\int_0^1 x^2 \\, dx = \\frac{1}{3}
$$

![Quiet editorial workspace](https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80)

[^1]: Spacing is engineered from a single base unit so the page stays coherent at every scale.
`;
