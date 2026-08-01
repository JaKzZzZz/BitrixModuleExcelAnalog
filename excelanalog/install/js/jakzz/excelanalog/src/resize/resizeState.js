let activeResize = null;

export function setActiveResize(data) {
	activeResize = data;
}

export function getActiveResize() {
	return activeResize;
}

export function clearActiveResize() {
	activeResize = null;
}
