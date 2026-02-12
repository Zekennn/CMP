/**
 * List of 20 teams for T20 2026
 */
export const T20_2026_TEAMS = [
    "India",
    "Sri Lanka",
    "Australia",
    "England",
    "South Africa",
    "Afghanistan",
    "New Zealand",
    "West Indies",
    "USA",
    "Pakistan",
    "Ireland",
    "Namibia",
    "Netherlands",
    "Italy",
    "Canada",
    "Zimbabwe",
    "Oman",
    "Nepal",
    "United Arab Emirates (UAE)",
    "Scotland"
];

/**
 * Mapping of team names to their flag image paths.
 */
export const teamLogos: Record<string, string> = {
    "India": "/flags/Flag-of-India-01-1.png",
    "Sri Lanka": "/flags/Sri-Lankan-01-1.png",
    "Australia": "/flags/flag-of-Australia-01.png",
    "England": "/flags/England-01-1.png",
    "South Africa": "/flags/South-Africa-01-1.png",
    "Afghanistan": "/flags/flag-of-afghanistan-01.png",
    "New Zealand": "/flags/New-Zealand-01-1.png",
    "USA": "/flags/America-01-1.png",
    "Pakistan": "/flags/Flag-of-Pakistan-01-1.png",
    "Ireland": "/flags/Flag-of-Ireland-01-1.png",
    "Namibia": "/flags/Namibia-01-1.png",
    "Netherlands": "/flags/Netherlands-01-1.png",
    "Italy": "/flags/Flag-of-Italy-01-1.png",
    "Canada": "/flags/Flag-of-Canada-01-1.png",
    "Zimbabwe": "/flags/Zimbabwe-01.png",
    "Nepal": "/flags/nepal-01-1.png",
    "United Arab Emirates (UAE)": "/flags/United-Arab-Emirates-01-1.png",
};

/**
 * Gets the logo path for a team, or null if not found.
 */
export const getTeamLogo = (teamName: string): string | null => {
    if (!teamName) return null;

    const normalizedName = teamName.trim();

    // Direct match
    if (teamLogos[normalizedName]) return teamLogos[normalizedName];

    // Case-insensitive match
    const lowerName = normalizedName.toLowerCase();
    for (const [name, path] of Object.entries(teamLogos)) {
        if (name.toLowerCase() === lowerName) return path;
        if (lowerName.includes(name.toLowerCase())) return path;
        if (name.toLowerCase().includes(lowerName)) return path;
    }

    return null;
};
