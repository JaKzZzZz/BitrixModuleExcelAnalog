import {
	DEFAULT_COLUMNS,
	DEFAULT_ROWS,
	MAX_COLUMNS,
	MAX_ROWS,
} from "../state.js";
import { setCellValue } from "../table/cell.js";

function getDefaultData() {
	return {
		rows: DEFAULT_ROWS,
		columns: DEFAULT_COLUMNS,
		cells: {},
	};
}

function clampSize(value, fallback, max) {
	const number = Number(value);
	if (!Number.isFinite(number) || number < 1) {
		return fallback;
	}

	return Math.min(max, Math.floor(number));
}

export function loadTable(instance) {
	const hiddenInput = instance.hiddenInput;
	let data;

	try {
		data = hiddenInput.value
			? JSON.parse(hiddenInput.value)
			: getDefaultData();
	} catch (error) {
		console.error("Ошибка при загрузке таблицы:", error);
		data = getDefaultData();
	}

	instance.state.rows = clampSize(data.rows, DEFAULT_ROWS, MAX_ROWS);
	instance.state.columns = clampSize(data.columns, DEFAULT_COLUMNS, MAX_COLUMNS);
	instance.state.cells =
		data.cells && !Array.isArray(data.cells) && typeof data.cells === "object"
			? data.cells
			: {};
}

export function saveTable(instance) {
	const hiddenInput = instance.hiddenInput;

	if (!hiddenInput) {
		console.error("Не найден hidden input");
		return false;
	}

	try {
		hiddenInput.value = JSON.stringify({
			rows: instance.state.rows,
			columns: instance.state.columns,
			cells: instance.state.cells,
		});
		return true;
	} catch (error) {
		console.error("Ошибка сохранения состояния таблицы:", error);
		return false;
	}
}

export function updateCellDelayed(instance, row, col, value) {
	clearTimeout(instance.saveTimeout);

	instance.saveTimeout = setTimeout(() => {
		setCellValue(instance.state, row, col, value);
		saveTable(instance);
	}, 300);
}
