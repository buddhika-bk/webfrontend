import { useNavigate } from 'react-router-dom';
import { FiArrowRight, FiArrowUpRight } from 'react-icons/fi';
import { SectionHead, TiltCard } from './glass/Glass';
import { demos } from '../data/works';
import styles from './DemoShowcase.module.css';

/** "Website demos" card grid. Shared by Home and the Web Development page. */
export default function DemoShowcase({ id = 'demos', eyebrow = 'Explore our demos', title, lead, portfolioLink = false, style }) {
  const navigate = useNavigate();
  return (
    <section className="wp-section" id={id} style={style}>
      <div className="wp-container">
        <SectionHead
          align="center"
          eyebrow={eyebrow}
          title={title || <>Experience our <span className="wp-grad">work</span></>}
          lead={lead || 'Interactive demo websites you can open and use. Click any one to try it.'}
        />
        <div className={`${styles.demos} wp-rail wp-rail--narrow`}>
          {demos.map((d, i) => (
            <TiltCard
              key={d.path}
              max={8}
              className={styles.demo}
              data-reveal
              style={{ '--delay': `${(i % 4) * 0.06}s` }}
              onClick={() => navigate(d.path)}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(d.path)}
            >
              <div className={styles.img}>
                <img src={d.image} alt={`${d.label} website demo`} loading="lazy" width="1280" height="800" />
                <span className={styles.tag}>{d.tag}</span>
              </div>
              <div className={styles.body}>
                <h3>{d.label}</h3>
                <span>View demo <FiArrowUpRight /></span>
              </div>
            </TiltCard>
          ))}
        </div>
        {portfolioLink && (
          <div className={styles.more} data-reveal>
            <button className="wp-btn wp-btn--primary" onClick={() => navigate('/portfolio')}>
              See the full portfolio <FiArrowRight />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
