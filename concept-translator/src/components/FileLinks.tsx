import { REPO_BLOB_BASE } from '../data/types';

// Every concept row links to the REAL files where the idea is used in context.
export function FileLinks({ files }: { files: string[] }) {
  return (
    <ul className="file-links">
      {files.map((path) => (
        <li key={path}>
          <a href={`${REPO_BLOB_BASE}${path}`} target="_blank" rel="noreferrer">
            {path}
          </a>
        </li>
      ))}
    </ul>
  );
}
