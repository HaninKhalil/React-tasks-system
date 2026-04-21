import { UserPlus } from 'lucide-react';
import styles from '../styles/AdminUsers.module.css';
import AddUserModal from '../components/instructor/AddUserModal';
import { useAdminUsersPage } from '../hooks/useAdminUsersPage';
import ResetPasswordModal from '../components/admin-users/ResetPasswordModal';
import EditUserModal from '../components/admin-users/EditUserModal';
import DeleteUserModal from '../components/admin-users/DeleteUserModal';
import UsersTable from '../components/admin-users/UsersTable';
import UsersToolbar from '../components/admin-users/UsersToolbar';

export default function AdminUsers() {
    const {
        users, loading, error, toast,
        search, setSearch, filterRole, setFilterRole, filtered,
        resetTarget, setResetTarget, newPassword, setNewPassword,
        pwError, setPwError, pwSuccess, pwLoading,
        showAddModal, setShowAddModal,
        newUserForm, setNewUserForm, createLoading, createError, setCreateError,
        editTarget, setEditTarget, editName, setEditName, editEmail, setEditEmail,
        editLoading, editError, setEditError,
        deleteTarget, setDeleteTarget,
        handleEditSubmit, handleCreateUser, handleRoleChange, handleDelete, handleResetSubmit,
    } = useAdminUsersPage();

    if (loading) return <div className={styles.loadingWrap}><div className={styles.spinner} /></div>;
    if (error) return <div className={styles.error}>{error}</div>;

    return (
        <div className={styles.page}>

            {toast && <div className={styles.toast}>{toast}</div>}

            {resetTarget && (
                <ResetPasswordModal
                    resetTarget={resetTarget}
                    newPassword={newPassword}
                    setNewPassword={setNewPassword}
                    pwError={pwError}
                    pwSuccess={pwSuccess}
                    pwLoading={pwLoading}
                    onCancel={() => { setResetTarget(null); setNewPassword(''); setPwError(''); }}
                    onSubmit={handleResetSubmit}
                />
            )}

            {editTarget && (
                <EditUserModal
                    editTarget={editTarget}
                    editName={editName}
                    setEditName={setEditName}
                    editEmail={editEmail}
                    setEditEmail={setEditEmail}
                    editError={editError}
                    editLoading={editLoading}
                    onCancel={() => { setEditTarget(null); setEditError(''); }}
                    onSubmit={handleEditSubmit}
                />
            )}

            {deleteTarget && (
                <DeleteUserModal
                    deleteTarget={deleteTarget}
                    onCancel={() => setDeleteTarget(null)}
                    onConfirm={handleDelete}
                />
            )}

            <div className={`${styles.ph} animate-fade-up`}>
                <div>
                    <h1>User management</h1>
                    <p className={styles.phSub}>{users.length} total users</p>
                </div>
                <button onClick={() => setShowAddModal(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <UserPlus size={15} />
                    Add member
                </button>
            </div>

            <UsersToolbar
                search={search}
                setSearch={setSearch}
                filterRole={filterRole}
                setFilterRole={setFilterRole}
            />

            <UsersTable
                filtered={filtered}
                onRoleChange={handleRoleChange}
                onEdit={u => {
                    setEditTarget({ id: u.id, full_name: u.full_name, email: u.email });
                    setEditName(u.full_name ?? '');
                    setEditEmail(u.email);
                    setEditError('');
                }}
                onReset={u => {
                    setResetTarget({ id: u.id, name: u.full_name ?? u.email });
                    setNewPassword('');
                    setPwError('');
                }}
                onDelete={u => setDeleteTarget({ id: u.id, name: u.full_name })}
            />

            <AddUserModal
                show={showAddModal}
                onClose={() => { setShowAddModal(false); setCreateError(null); }}
                newUserForm={newUserForm}
                setNewUserForm={setNewUserForm}
                createLoading={createLoading}
                createError={createError}
                handleCreateUser={handleCreateUser}
            />
        </div>
    );
}
