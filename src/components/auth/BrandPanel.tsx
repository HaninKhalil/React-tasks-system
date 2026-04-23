import { useState, useEffect } from 'react';
import styles from '../../styles/BrandPanel.module.css';

const PHRASES = [
    'Clear tasks, real progress.',
    'Your team\'s work, all in one place.',
];

const TYPE_SPEED = 55;
const DELETE_SPEED = 28;
const PAUSE_MS = 2200;

interface Props {
    illustration?: string;
}
export default function BrandPanel({ illustration }: Props) {
    const [phraseIdx, setPhraseIdx] = useState(0);
    const [displayed, setDisplayed] = useState('');
    const [isDeleting, setIsDeleting] = useState(false);
    const [showCursor, setShowCursor] = useState(true);

    useEffect(() => {
        const current = PHRASES[phraseIdx];
        let id: ReturnType<typeof setTimeout>;

        if (!isDeleting && displayed.length < current.length) {
            id = setTimeout(() => setDisplayed(current.slice(0, displayed.length + 1)), TYPE_SPEED);
        } else if (!isDeleting && displayed.length === current.length) {
            id = setTimeout(() => setIsDeleting(true), PAUSE_MS);
        } else if (isDeleting && displayed.length > 0) {
            id = setTimeout(() => setDisplayed(current.slice(0, displayed.length - 1)), DELETE_SPEED);
        } else {
            setIsDeleting(false);
            setPhraseIdx(i => (i + 1) % PHRASES.length);
        }

        return () => clearTimeout(id);
    }, [displayed, isDeleting, phraseIdx]);

    useEffect(() => {
        const id = setInterval(() => setShowCursor(v => !v), 530);
        return () => clearInterval(id);
    }, []);

    return (
        <div className={styles.panel}>
            <div className={`${styles.text} ${styles.animateText}`}>
                <div className={`${styles.brand} ${styles.animateBrand}`}>
                        <img src="/logo/logotransperant.png" alt="Cohort" className={styles.brandMark} />
                    <span className={styles.brandName}>Cohort</span>
                </div>
                <p className={styles.tagline}>
                    One place for your team's work.<br />
                    <em>
                        {displayed}
                        <span className={`${styles.cursor} ${showCursor ? styles.cursorVisible : ''}`}>|</span>
                    </em>
                </p>
                <div className={`${styles.dots} ${styles.animateDots}`}>
                    <span className={styles.dot} />
                    <span className={styles.dot} />
                    <span className={styles.dot} />
                </div>
            </div>
            <div className={`${styles.illu} ${styles.animateIllu}`}>
                <img
                    src={illustration}
                    alt="illustration image"
                    aria-hidden="true"
                />
            </div>
        </div>
    );
}