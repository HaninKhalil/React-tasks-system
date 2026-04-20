import styles from '../../styles/BrandPanel.module.css';

interface Props {
    illustration?: string;
}
export default function BrandPanel({ illustration }: Props) {
    return (
        <div className={styles.panel}>
            <div className={styles.text}>
                <div className={styles.brand}>
                    <span className={styles.brandMark}>C</span>
                    <span className={styles.brandName}>Cohort</span>
                </div>
                <p className={styles.tagline}>
                    One place for your team's work.<br />
                    <em>Clear tasks, real progress.</em>
                </p>
                <div className={styles.dots}>
                    <span className={styles.dot} />
                    <span className={styles.dot} />
                    <span className={styles.dot} />
                </div>
            </div>
            <div className={styles.illu}>
                <img
                    src={illustration}
                    alt="illustration image"
                    aria-hidden="true"
                />
            </div>

        </div>
    );
}