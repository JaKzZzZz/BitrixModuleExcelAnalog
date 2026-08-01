export function getCellKey(row, col) {
	return `${row}-${col}`;
}

export function getCellValue(state, row, col) {
	const key = getCellKey(row, col);
	return state.cells[key] ?? "";
}

export function setCellValue(state, row, col, value) {
	const key = getCellKey(row, col);

	if (String(value).trim() === "") {
		delete state.cells[key];
	} else {
		state.cells[key] = value;
	}
}

export function getCellHtmlId(uid, row, col) {
	return `cell-${uid}-${row}-${col}`;
}

export function removeOutOfBoundsCells(state) {
	for (const key of Object.keys(state.cells)) {
		const [row, col] = key.split("-");

		if (Number(row) > state.rows || Number(col) > state.columns) {
			delete state.cells[key];
		}
	}
}
