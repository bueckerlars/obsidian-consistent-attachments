export interface VaultPathEntry {
	path: string;
	name: string;
}

export interface OccupancyOptions {
	/** Windows, macOS, and iOS reject two names that differ only by case. */
	caseInsensitive: boolean;
	/** File being renamed. It does not block its own destination. */
	ignorePath?: string;
}

function basename(filePath: string): string {
	const slash = filePath.lastIndexOf("/");
	return slash >= 0 ? filePath.slice(slash + 1) : filePath;
}

function sameFile(path: string, ignorePath: string | undefined, caseInsensitive: boolean): boolean {
	if (!ignorePath) {
		return false;
	}
	if (path === ignorePath) {
		return true;
	}
	return caseInsensitive && path.toLowerCase() === ignorePath.toLowerCase();
}

/**
 * Obsidian's path index is case-sensitive, so an exact miss can still be a
 * real collision on a case-insensitive filesystem.
 */
export function destinationIsTaken(
	candidate: string,
	exactPath: string | null,
	siblings: readonly VaultPathEntry[],
	options: OccupancyOptions
): boolean {
	if (exactPath) {
		return !sameFile(exactPath, options.ignorePath, options.caseInsensitive);
	}
	if (!options.caseInsensitive) {
		return false;
	}

	const wanted = basename(candidate).toLowerCase();
	return siblings.some(
		(entry) =>
			!sameFile(entry.path, options.ignorePath, true) && entry.name.toLowerCase() === wanted
	);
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
