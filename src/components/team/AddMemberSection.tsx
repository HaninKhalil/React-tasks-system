import styles from '../../styles/TeamManagement.module.css';
import type { TeamWithMembers } from '../../hooks/useTeamManagementData';
import { useTeamManagement } from '../../context/TeamManagementContext';

interface Props {
    team: TeamWithMembers;
}

export default function AddMemberSection({ team }: Props) {
    const { 
        allUsers, selectedUsersForTeam, setSelectedUsersForTeam, 
        searchQueries, setSearchQueries, handleAddMembersToTeam, updatingTeamId 
    } = useTeamManagement();

    const searchQuery = searchQueries[team.id] || '';
    const selectedUsers = selectedUsersForTeam[team.id] || [];

    const setSearchQuery = (val: string) => {
        setSearchQueries(prev => ({ ...prev, [team.id]: val }));
    };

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
                                    setSelectedUsersForTeam(prev => {
                                        const teamSelected = prev[team.id] ?? [];
                                        const currentlySelected = teamSelected.includes(student.id);
                                        return {
                                            ...prev,
                                            [team.id]: currentlySelected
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
                disabled={!(selectedUsers?.length > 0) || updatingTeamId === team.id}
                className="btn btn-primary btn-full"
                style={{ marginTop: 10 }}
            >
                {updatingTeamId === team.id ? `Processing ${selectedUsers.length} member${selectedUsers.length !== 1 ? 's' : ''}...` : (
                    selectedUsers.length > 0
                        ? `Add ${selectedUsers.length} member${selectedUsers.length !== 1 ? 's' : ''}`
                        : 'Select members to add'
                )}
            </button>
        </div>
    );
}
