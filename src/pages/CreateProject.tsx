import { useCreateProjectData } from '../hooks/useCreateProjectData';

export default function CreateProject() {
  const {
    filteredTeams,
    teamSearch,
    setTeamSearch,
    isDropdownOpen,
    setIsDropdownOpen,
    isLoading,
    error,
    success,
    isCreating,
    formData,
    setFormData,
    handleSubmit,
    user
  } = useCreateProjectData();

  if (isLoading) {
    return (
    <div className="loading-page">
        <div className="loading-spinner" />
    </div>)
  }

  if (!user || user.role !== 'instructor') {
    return (
      <div style={{ padding: 32 }}>
        <div style={{ color: '#EF4444', fontWeight: 500 }}>Only instructors can access this page</div>
      </div>
    );
  }

  return (
    <div style={{ padding: 32, maxWidth: 640, margin: '0 auto' }} className="animate-fade-up">
      <div style={{ marginBottom: 28 }} className="animate-fade-down">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 700, marginBottom: 6 }}>
          New project
        </h1>
        <p style={{ fontSize: 14, color: 'var(--color-text-secondary)' }}>
          Create a project and assign it to an existing team.
        </p>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }} className="animate-fade-up delay-1">
        <div className="form-field">
          <label className="form-label">Project name</label>
          <input
            className="form-input"
            type="text"
            value={formData.name}
            onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
            placeholder="e.g. Collab System"
            required
          />
        </div>

        <div className="form-field">
          <label className="form-label">Description <span style={{ fontWeight: 400, color: 'var(--color-text-secondary)' }}>(optional)</span></label>
          <textarea
            className="form-input"
            value={formData.description}
            onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
            placeholder="What is this project about?"
            rows={3}
            style={{ resize: 'vertical', fontFamily: 'var(--font-body)' }}
          />
        </div>

        <div className="form-field">
          <label className="form-label">Project due date</label>
          <input
            className="form-input"
            type="date"
            value={formData.due_date}
            onChange={e => setFormData(p => ({ ...p, due_date: e.target.value }))}
            min={new Date().toISOString().split('T')[0]}
            required
          />
        </div>

        <div className="form-field" style={{ position: 'relative' }}>
          <label className="form-label">Assign to team</label>
          <input
            type="text"
            placeholder="Search and select a team..."
            className="form-input"
            value={teamSearch}
            onFocus={() => setIsDropdownOpen(true)}
            onBlur={() => setTimeout(() => setIsDropdownOpen(false), 200)}
            onChange={(e) => {
              setTeamSearch(e.target.value);
              setIsDropdownOpen(true);
              // Clear actual selected ID when user starts typing something new
              if (formData.selectedTeamId) {
                setFormData(p => ({ ...p, selectedTeamId: '' }));
              }
            }}
            required
            autoComplete="off"
            style={{ marginBottom: 0 }}
          />
          {isDropdownOpen && (
            <div style={{
              position: 'absolute', top: '100%', left: 0, right: 0,
              background: '#fff', border: '1px solid var(--color-gray-soft)',
              borderRadius: 'var(--radius-md)', zIndex: 10,
              maxHeight: 200, overflowY: 'auto',
              boxShadow: 'var(--shadow-md)',
              marginTop: '4px'
            }}>
              {filteredTeams.length === 0 ? (
                <div style={{ padding: '10px 14px', color: 'var(--color-text-secondary)', fontSize: 13 }}>
                  No teams found
                </div>
              ) : (
                filteredTeams.map(t => (
                  <div
                    key={t.id}
                    style={{
                      padding: '10px 14px', cursor: 'pointer', fontSize: 13,
                      borderBottom: '1px solid var(--color-bg-solid)',
                      background: formData.selectedTeamId === t.id ? 'var(--color-bg-solid)' : 'transparent',
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.background = 'var(--color-bg-solid)')}
                    onMouseOut={(e) => {
                      if (formData.selectedTeamId !== t.id) e.currentTarget.style.background = 'transparent';
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault(); // Prevents input blur race condition
                      setFormData(p => ({ ...p, selectedTeamId: t.id }));
                      setTeamSearch(t.name);
                      setIsDropdownOpen(false);
                    }}
                  >
                    {t.name}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {error && <p className="form-error">{error}</p>}
        {success && <p className="form-success" style={{ color: 'var(--color-green-dark)', padding: '10px', background: '#d1fae5', borderRadius: '4px', border: '1px solid #10b981', fontSize: '14px' }}>{success}</p>}

        <button
          type="submit"
          className="btn btn-primary btn-full btn-lg"
          disabled={isCreating || !formData.name.trim() || !formData.selectedTeamId || !formData.due_date}
        >
          {isCreating ? 'Creating…' : 'Create project'}
        </button>
      </form>
    </div>
  );
}