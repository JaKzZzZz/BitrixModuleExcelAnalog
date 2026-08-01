export const DEFAULT_ROWS = 4;
export const DEFAULT_COLUMNS = 4;
export const MAX_ROWS = 50;
export const MAX_COLUMNS = 50;

export function createState() {
	return {
		rows: DEFAULT_ROWS,
		columns: DEFAULT_COLUMNS,
		cells: {},
	};
}
