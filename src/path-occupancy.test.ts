import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { destinationIsTaken, nextFreePath, type VaultPathEntry } from "./path-occupancy.ts";

const windowsFolder: VaultPathEntry[] = [
	{ path: "ComFyUi/附件资源/Image.png", name: "Image.png" },
	{ path: "ComFyUi/附件资源/Image 1.png", name: "Image 1.png" },
	{ path: "ComFyUi/附件资源/Image-1.png", name: "Image-1.png" },
];

function takenOn(
	siblings: readonly VaultPathEntry[],
	caseInsensitive: boolean,
	ignorePath?: string
): (candidate: string) => boolean {
	return (candidate) => {
		const exact = siblings.find((entry) => entry.path === candidate)?.path ?? null;
		return destinationIsTaken(candidate, exact, siblings, { caseInsensitive, ignorePath });
	};
}

describe("destinationIsTaken", () => {
	it("treats a different-case sibling as occupied on a case-insensitive filesystem", () => {
		assert.equal(
			destinationIsTaken("ComFyUi/附件资源/image.png", null, windowsFolder, {
				caseInsensitive: true,
			}),
			true
		);
	});

	it("leaves different-case names free on a case-sensitive filesystem", () => {
		assert.equal(
			destinationIsTaken("ComFyUi/附件资源/image.png", null, windowsFolder, {
				caseInsensitive: false,
			}),
			false
		);
	});

	it("does not treat the file being renamed as a collision with itself", () => {
		assert.equal(
			destinationIsTaken("dir/image.png", null, [{ path: "dir/Image.png", name: "Image.png" }], {
				caseInsensitive: true,
				ignorePath: "dir/Image.png",
			}),
			false
		);
	});
});

describe("nextFreePath", () => {
	it("appends a numeric suffix when the name collides only by case", () => {
		const taken = takenOn(windowsFolder, true);
		assert.equal(nextFreePath("ComFyUi/附件资源/image.png", taken), "ComFyUi/附件资源/image-2.png");
		assert.equal(
			nextFreePath("ComFyUi/附件资源/image 1.png", taken),
			"ComFyUi/附件资源/image 1-1.png"
		);
	});

	it("keeps the original name when nothing occupies it", () => {
		assert.equal(
			nextFreePath("ComFyUi/附件资源/other.png", takenOn(windowsFolder, true)),
			"ComFyUi/附件资源/other.png"
		);
	});

	it("keeps an exact-case suffix when the filesystem is case-sensitive", () => {
		const siblings: VaultPathEntry[] = [{ path: "dir/image.png", name: "image.png" }];
		assert.equal(nextFreePath("dir/Image.png", takenOn(siblings, false)), "dir/Image.png");
		assert.equal(nextFreePath("dir/image.png", takenOn(siblings, false)), "dir/image-1.png");
	});
});
