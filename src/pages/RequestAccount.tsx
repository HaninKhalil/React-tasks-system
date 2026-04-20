import BrandPanel from '../components/auth/BrandPanel';
import AuthCard from '../components/auth/AuthCard';
import RequestAccountForm from '../components/auth/RequestAccountForm';
import styles from '../styles/Login.module.css';

export default function RequestAccount() {
  return (
    <div className={styles.page}>
      <BrandPanel illustration='/illustrations/illu_workspace.svg'/>
      <AuthCard
        title="Request access"
        subtitle="Your instructor will review and create your account"
      >
        <RequestAccountForm />
      </AuthCard>
    </div>
  );
}