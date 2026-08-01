export function getCellSize() {
	const styles = getComputedStyle(document.documentElement);

	return {
		width: parseInt(styles.getPropertyValue("--excel-cell-width"), 10) || 30,
		height: parseInt(styles.getPropertyValue("--excel-cell-height"), 10) || 30,
	};
}
