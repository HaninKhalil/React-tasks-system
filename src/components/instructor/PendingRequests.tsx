import styles from '../../styles/InstructorManagement.module.css';
import type { AccountRequest } from '../../types/accountRequest';

interface Props {
  requests: AccountRequest[];
  approvalAction: string | null;
  handleApproveRequest: (request: AccountRequest) => void;
  handleRejectRequest: (id: string) => void;
}

export default function PendingRequests({
  requests, approvalAction, handleApproveRequest, handleRejectRequest
}: Props) {
  if (requests.length === 0) return null;

  return (
    <div className={styles.requestsSection}>
      <h2 className={styles.sectionTitle}>
        Pending requests ({requests.length})
      </h2>
      <div className={styles.requestList}>
        {requests.map(request => (
          <div key={request.id} className={styles.requestCard}>
            <div>
              <div className={styles.requestName}>{request.full_name}</div>
              <div className={styles.requestEmail}>{request.email}</div>
              {request.message && (
                <div className={styles.requestMessage}>{request.message}</div>
              )}
            </div>
            <div className={styles.requestActions}>
              <button
                onClick={() => handleApproveRequest(request)}
                disabled={approvalAction === request.id}
                className={styles.btnApprove}
              >
                {approvalAction === request.id ? 'Processing…' : 'Approve'}
              </button>
              <button
                onClick={() => handleRejectRequest(request.id)}
                disabled={approvalAction === request.id}
                className={styles.btnReject}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
