import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import styles from '../../styles/MainLayout.module.css';
import Footer from './Footer';

export default function MainLayout() {
    return (
        <div className={styles.layout}>
            <Sidebar />
            <main className={styles.main}>
                <div className={styles.main}>
                    <div className={styles.content}>
                        <Outlet />
                    </div>
                    <Footer />
                </div>
            </main>
        </div>
    );
}