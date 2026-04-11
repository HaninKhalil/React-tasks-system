import type { ProjectSummary } from '../hooks/useInstructorManagementData';

export function downloadProjectsCSV(projects: ProjectSummary[], filename = 'instructor_export.csv') {
    if (!projects || projects.length === 0) {
        alert("No project data available to export.");
        return;
    }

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

    const rows = projects.map(p => {
        const doneRate = p.totalTasks === 0 ? 0 : Math.round((p.completedTasks / p.totalTasks) * 100);
        return [
            `"${(p.name || '').replace(/"/g, '""')}"`,
            `"${(p.teamName || '').replace(/"/g, '""')}"`,
            p.totalTasks,
            p.completedTasks,
            p.inProgressTasks,
            p.todoTasks,
            doneRate,
            `"${p.teamMembers.map(m => m.full_name || m.email).join(', ')}"`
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
