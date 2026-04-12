import styles from '../../styles/TeamManagement.module.css';
import type { TeamWithMembers, AllUsers } from '../../hooks/useTeamManagementData';

interface Props {
    team: TeamWithMembers;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    allUsers: AllUsers[];
    selectedUsers: string[];
    setSelectedUsers: (updater: (prev: Record<string, string[]>) => Record<string, string[]>) => void;
    handleAddMembersToTeam: (teamId: string) => void;
}

export default function AddMemberSection({
    team, searchQuery, setSearchQuery, allUsers, selectedUsers, setSelectedUsers, handleAddMembersToTeam
}: Props) {
    return (
        <div className={styles.addMemberSection}>
            <div className={styles.sectionLabel}>
                Add members ({selectedUsers.length} selected)
            </div>
            <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search by name or email"
                className="form-input"
                style={{ marginBottom: 8 }}
            />
            <div className={styles.studentList}>
                {(() => {
                    const search = searchQuery.trim().toLowerCase();
                    const filtered = allUsers
                        .filter(u => !team.teamMembers.some(m => m.id === u.id))
                        .filter(u => {
                            if (!search) return true;
                            return (
                                u.full_name?.toLowerCase().includes(search) ||
                                u.email.toLowerCase().includes(search)
                            );
                        });

                    if (filtered.length === 0) {
                        return <div className={styles.noMembers}>No matching students found.</div>;
                    }

                    return filtered.map(student => {
                        const isSelected = selectedUsers.includes(student.id);
                        return (
                            <div
                                key={student.id}
                                className={`${styles.studentItem} ${isSelected ? styles.studentItemSelected : ''}`}
                                onClick={() => {
                                    setSelectedUsers(prev => {
                                        const teamSelected = prev[team.id] ?? [];
                                        return {
                                            ...prev,
                                            [team.id]: isSelected
                                                ? teamSelected.filter(id => id !== student.id)
                                                : [...teamSelected, student.id],
                                        };
                                    });
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={isSelected}
                                    onChange={() => { }}
                                    style={{ marginRight: 8, cursor: 'pointer' }}
                                />
                                <div>
                                    <div className={styles.memberName}>{student.full_name ?? 'Unknown'}</div>
                                    <div className={styles.memberEmail}>{student.email}</div>
                                </div>
                            </div>
                        );
                    });
                })()}
            </div>
            <button
                onClick={() => handleAddMembersToTeam(team.id)}
                disabled={!(selectedUsers?.length > 0)}
                className="btn btn-primary btn-full"
                style={{ marginTop: 10 }}
            >
                Add {selectedUsers.length || ''} member{selectedUsers.length !== 1 ? 's' : ''}
            </button>
        </div>
    );
}
