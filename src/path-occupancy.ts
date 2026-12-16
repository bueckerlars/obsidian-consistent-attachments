export interface VaultPathEntry {
	path: string;
	name: string;
}

function basename(filePath: string): string {
	const slash = filePath.lastIndexOf("/");
	return slash >= 0 ? filePath.slice(slash + 1) : filePath;
}

/**
 * A case-only name clash is a collision on every OS. Vaults sync between
 * case-sensitive and case-insensitive devices, so the suffix must not depend
 * on which computer runs the move.
 */
export function destinationIsTaken(
	candidate: string,
	exactPath: string | null,
	siblings: readonly VaultPathEntry[],
	ignorePath?: string
): boolean {
	if (exactPath) {
		return exactPath !== ignorePath;
	}

	const wanted = basename(candidate).toLowerCase();
	return siblings.some((entry) => entry.path !== ignorePath && entry.name.toLowerCase() === wanted);
}

export function nextFreePath(desiredPath: string, taken: (candidate: string) => boolean): string {
	if (!taken(desiredPath)) {
		return desiredPath;
	}

	const extIndex = desiredPath.lastIndexOf(".");
	const base = extIndex >= 0 ? desiredPath.slice(0, extIndex) : desiredPath;
	const ext = extIndex >= 0 ? desiredPath.slice(extIndex) : "";
	let index = 1;
	while (true) {
		const candidate = `${base}-${index}${ext}`;
		if (!taken(candidate)) {
			return candidate;
		}
		index += 1;
	}
}
