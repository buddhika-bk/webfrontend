import { FiArrowUpRight, FiDownload, FiFileText } from 'react-icons/fi';
import s from './ProductDocument.module.css';

export default function ProductDocument({ product, file, pages, size }) {
  const url = `/documents/${file}.pdf`;
  return <section className={s.document} id="system-document" aria-labelledby="system-document-heading">
    <a className={s.cover} href={url} target="_blank" rel="noopener noreferrer" aria-label={`View ${product} system document PDF`}>
      <img src={`/documents/${file}.jpg`} alt={`${product} presentation cover`} loading="lazy" width="768" height="432" />
      <span><FiFileText />PDF DOCUMENT<FiArrowUpRight /></span>
    </a>
    <div className={s.copy}>
      <span className={s.eyebrow}>TAKE A CLOSER LOOK</span>
      <h2 id="system-document-heading">Your {product} system document.</h2>
      <p>Explore the system in the full product presentation. View the PDF in your browser or download a copy to read and share.</p>
      <span className={s.meta}>PDF · {pages} pages · {size}</span>
      <div className={s.actions}>
        <a className={s.view} href={url} target="_blank" rel="noopener noreferrer">View document<FiArrowUpRight /></a>
        <a className={s.download} href={url} download={`${product.replaceAll(' ', '-')}-System-Document.pdf`}>Download PDF<FiDownload /></a>
      </div>
    </div>
  </section>;
}
