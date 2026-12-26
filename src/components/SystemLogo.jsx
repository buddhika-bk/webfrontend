const FILES = {
  'mint-pos': '/images/logos/mint-pos.svg',
  salonflow: '/images/logos/salonflow.svg',
  restomaster: '/images/logos/restomaster.svg',
  'webpoint-one': '/images/logos/webpoint-one.svg',
  'webpoint-lms': '/images/lms-system/mark.webp',
};

/** The logo mark of a WebPoint system. `id` is the product key; the name always sits beside it as text. */
export default function SystemLogo({ id, size = 40, className }) {
  if (!FILES[id]) return null;
  return <img src={FILES[id]} alt="" width={size} height={size} className={className} style={{ display: 'block', width: size, height: size, flex: 'none', objectFit: 'contain' }} />;
}
