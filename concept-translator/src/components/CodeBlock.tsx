interface Props {
  code: string;
  framework: 'react' | 'angular';
  label?: string;
}

export function CodeBlock({ code, framework, label }: Props) {
  return (
    <div className={`code-block code-${framework}`}>
      {label && <span className="code-label">{label}</span>}
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}
