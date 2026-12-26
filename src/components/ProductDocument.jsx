import { FiArrowUpRight, FiDownload, FiFileText } from 'react-icons/fi';
import './ProductDocument.css';

export default function ProductDocument({ product, file, pages, size, text, topics }) {
  const url = `/documents/${file}.pdf`;
  return <section className="wsd-document" id="system-document" aria-labelledby="system-document-heading">
    <a className="wsd-cover" href={url} target="_blank" rel="noopener noreferrer" aria-label={`View the ${product} client guide PDF`}>
      <img src={`/documents/${file}.jpg`} alt={`Cover of the ${product} client guide`} loading="lazy" width="760" height="1075" />
    </a>
    <div className="wsd-copy">
      <h2 id="system-document-heading">The {product} client guide.</h2>
      <p>{text}</p>
      <ul>{topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
      <span className="wsd-meta"><FiFileText />PDF, {pages} pages, {size}</span>
      <div className="wsd-actions">
        <a className="wsd-view" href={url} target="_blank" rel="noopener noreferrer">View guide<FiArrowUpRight /></a>
        <a className="wsd-download" href={url} download={`${product.replaceAll(' ', '-')}-Client-Guide.pdf`}>Download PDF<FiDownload /></a>
      </div>
    </div>
  </section>;
}
