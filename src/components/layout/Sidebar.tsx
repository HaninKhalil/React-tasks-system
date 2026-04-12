import { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
    LayoutDashboard, FolderOpen, FolderPlus, LayoutGrid, ClipboardList,
    Users, GraduationCap, User, LogOut, ChevronDown, Shield, Inbox,
} from 'lucide-react';
import { useAuthContext } from '../../context/AuthContext';
import { signOut } from '../../services/authService';
import { getInitials } from '../../utils/taskUtils';
import { useProjects } from '../../hooks/useProjects';
import styles from '../../styles/Sidebar.module.css';

export default function Sidebar() {
    const { user, isLeaderOfAny } = useAuthContext();
    const navigate  = useNavigate();
    const location  = useLocation();
    const projects  = useProjects(user?.id ?? '');

    const [hoverExpanded, setHoverExpanded] = useState(false);
    const [projectsOpen,  setProjectsOpen]  = useState(false);

    const isExpanded        = hoverExpanded;
    const isProjectsActive  = location.pathname.startsWith('/projects');

    function handleMouseEnter() { if (!hoverExpanded) setHoverExpanded(true); }
    function handleMouseLeave() { setHoverExpanded(false); }

    async function handleSignOut() {
        await signOut();
        navigate('/login');
    }

    if (!user) return null;

    const initials  = getInitials(user.full_name);
    const roleLabel = user.role === 'admin'
        ? 'Admin · IT'
        : user.role === 'instructor'
            ? 'Instructor'
            : isLeaderOfAny
                ? 'Student · Leader'
                : 'Student';

    function NavItem({
        to, icon, label, end = false,
    }: { to: string; icon: React.ReactNode; label: string; end?: boolean }) {
        return (
            <NavLink
                to={to}
                end={end}
                className={({ isActive }) => `${styles.navItem} ${isActive ? styles.navActive : ''}`}
            >
                {({ isActive }) => (
                    <>
                        {isActive && <div className={styles.curveTop} />}
                        <div className={`${styles.navIcon} ${isActive ? styles.navIconActive : ''}`}>
                            {icon}
                        </div>
                        {isExpanded && <span className={styles.navLabel}>{label}</span>}
                        {isActive && <div className={styles.curveBottom} />}
                    </>
                )}
            </NavLink>
        );
    }

    return (
        <aside
            className={`${styles.sidebar} ${!isExpanded ? styles.collapsed : ''}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <div className={styles.top}>
                <div className={styles.brand}>
                    <div className={styles.brandMark}>S</div>
                    {isExpanded && (
                        <div className={styles.brandText}>
                            <span className={styles.brandName}>Synco</span>
                            <span className={styles.brandSub}>Collaboration system</span>
                        </div>
                    )}
                </div>
            </div>

            <nav className={styles.nav}>

                {/* ── ADMIN ── */}
                {user.role === 'admin' && (
                    <>
                        {isExpanded && <span className={styles.sectionLabel}>Admin</span>}

                        <NavItem to="/dashboard"      icon={<LayoutDashboard size={17} />} label="Dashboard" />
                        <NavItem to="/admin/users"    icon={<Users size={17} />}            label="Users" />
                        <NavItem to="/admin/requests" icon={<Inbox size={17} />}            label="Requests" />

                        <div className={styles.divider} />
                        {isExpanded && <span className={styles.sectionLabel}>Read-only</span>}

                        <div
                            className={`${styles.navItem} ${isProjectsActive ? styles.navActive : ''}`}
                            onClick={() => setProjectsOpen(v => !v)}
                            style={{ cursor: 'pointer' }}
                        >
                            {isProjectsActive && <div className={styles.curveTop} />}
                            <div className={`${styles.navIcon} ${isProjectsActive ? styles.navIconActive : ''}`}>
                                <FolderOpen size={17} />
                            </div>
                            {isExpanded && (
                                <>
                                    <span className={styles.navLabel}>Projects</span>
                                    <ChevronDown
                                        size={13}
                                        className={`${styles.chevron} ${projectsOpen ? styles.chevronOpen : ''}`}
                                    />
                                </>
                            )}
                            {isProjectsActive && <div className={styles.curveBottom} />}
                        </div>

                        <NavItem to="/teams" icon={<Users size={17} />} label="Teams" />
                    </>
                )}

                {/* ── INSTRUCTOR / STUDENT / LEADER ── */}
                {user.role !== 'admin' && (
                    <>
                        {isExpanded && <span className={styles.sectionLabel}>Main</span>}

                        <NavItem to="/dashboard" icon={<LayoutDashboard size={17} />} label="Dashboard" />

                        {/* Projects collapsible */}
                        <div
                            className={`${styles.navItem} ${isProjectsActive ? styles.navActive : ''}`}
                            onClick={() => setProjectsOpen(v => !v)}
                            style={{ cursor: 'pointer' }}
                        >
                            {isProjectsActive && <div className={styles.curveTop} />}
                            <div className={`${styles.navIcon} ${isProjectsActive ? styles.navIconActive : ''}`}>
                                <FolderOpen size={17} />
                            </div>
                            {isExpanded && (
                                <>
                                    <span className={styles.navLabel}>Projects</span>
                                    <ChevronDown
                                        size={13}
                                        className={`${styles.chevron} ${projectsOpen ? styles.chevronOpen : ''}`}
                                    />
                                </>
                            )}
                            {isProjectsActive && <div className={styles.curveBottom} />}
                        </div>

                        {isExpanded && projectsOpen && (
                            <div className={styles.subList}>
                                <NavLink
                                    to="/projects"
                                    end
                                    className={({ isActive }) => `${styles.subItem} ${isActive ? styles.subItemActive : ''}`}
                                >
                                    All projects
                                </NavLink>
                                {projects.map(p => (
                                    <NavLink
                                        key={p.id}
                                        to={`/projects/${p.id}`}
                                        className={({ isActive }) => `${styles.subItem} ${isActive ? styles.subItemActive : ''}`}
                                    >
                                        <span className={styles.subDot} />
                                        <span className={styles.subName}>{p.name}</span>
                                    </NavLink>
                                ))}
                            </div>
                        )}

                        <NavItem to="/board" icon={<LayoutGrid size={17} />} label="Board" />

                        {/* Instructor section */}
                        {user.role === 'instructor' && (
                            <>
                                <div className={styles.divider} />
                                {isExpanded && <span className={styles.sectionLabel}>Manage</span>}

                                <NavItem to="/teams"        icon={<Users size={17} />}       label="Teams" />
                                <NavItem to="/projects/new" icon={<FolderPlus size={17} />}  label="New project" />

                                <div className={styles.divider} />
                                {isExpanded && <span className={styles.sectionLabel}>Instructor</span>}

                                <NavItem to="/instructor/overview" icon={<GraduationCap size={17} />} label="Overview" />
                                <NavItem to="/instructor/manage"   icon={<Users size={17} />}          label="Manage" />
                            </>
                        )}

                        {/* Leader section */}
                        {isLeaderOfAny && user.role !== 'instructor' && (
                            <>
                                <div className={styles.divider} />
                                {isExpanded && <span className={styles.sectionLabel}>Manage</span>}

                                <NavItem to="/tasks/new" icon={<ClipboardList size={17} />} label="New task" />
                            </>
                        )}
                    </>
                )}

                <div className={styles.divider} />
                {isExpanded && <span className={styles.sectionLabel}>Account</span>}

                <NavItem to="/profile" icon={<User size={17} />} label="Profile" />

            </nav>

            <div className={styles.bottom}>
                <div className={styles.userCard} onClick={() => navigate('/profile')}>
                    <div className={styles.userAvatar}>
                        {user.avatar_url
                            ? <img src={user.avatar_url} alt="" className={styles.avatarImg} />
                            : <span>{initials}</span>
                        }
                    </div>
                    {isExpanded && (
                        <div className={styles.userInfo}>
                            <span className={styles.userName}>{user.full_name ?? user.email}</span>
                            <span className={styles.userRole}>
                                {user.role === 'admin' && (
                                    <Shield size={10} style={{ marginRight: 3, verticalAlign: 'middle' }} />
                                )}
                                {roleLabel}
                            </span>
                        </div>
                    )}
                </div>

                <button className={styles.signOutBtn} onClick={handleSignOut}>
                    <div className={styles.signOutIcon}><LogOut size={15} /></div>
                    {isExpanded && <span className={styles.signOutText}>Sign out</span>}
                </button>
            </div>
        </aside>
    );
}