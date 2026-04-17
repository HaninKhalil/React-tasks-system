
export function downloadProjectsCSV(projects: any[], filename = 'instructor_export.csv') {
    if (!projects || projects.length === 0) {
        alert("No project data available to export.");
        return;
    }

    // Deduplicate projects by ID ONLY (per user request)
    const uniqueProjects = Array.from(
        new Map(projects.map(p => [p.id, p])).values()
    );

    const headers = [
        'Project Name',
        'Team Name',
        'Total Tasks',
        'Completed Tasks',
        'In Progress Tasks',
        'Todo Tasks',
        'Done Rate (%)',
        'Members'
    ];

    const rows = uniqueProjects.map(p => {
        const total = p.totalTasks || 0;
        const completed = p.completedTasks || 0;
        const doneRate = total === 0 ? 0 : Math.round((completed / total) * 100);
        
        // Clean and fallback values
        const projectName = (p.name || 'Untitled Project').trim();
        const rawTeamName = (p.teamName || '').trim();
        let displayTeamName = rawTeamName;
        
        // Strict UUID detection regex (8-4-4-4-12 hex format)
        const uuidRegex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
        
        if (!rawTeamName || uuidRegex.test(rawTeamName)) {
            displayTeamName = 'Unnamed Team';
        }

        const members = (p.teamMembers || [])
            .map((m: any) => (m.full_name || m.email || 'Unknown User').trim())
            .join(', ');

        const membersDisplay = members || 'No members assigned';

        return [
            `"${projectName.replace(/"/g, '""')}"`,
            `"${displayTeamName.replace(/"/g, '""')}"`,
            total,
            completed,
            p.inProgressTasks || 0,
            p.todoTasks || 0,
            doneRate,
            `"${membersDisplay.replace(/"/g, '""')}"`
        ];
    });

    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    
    // Append to body, click and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 100);
}
