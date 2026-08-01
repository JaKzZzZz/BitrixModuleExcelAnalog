import { getColumnName } from "./columnName.js";
import {
	getCellHtmlId,
	getCellValue,
	setCellValue,
} from "./cell.js";
import { updateCellDelayed } from "../network/api.js";
import { addResizeHandle } from "../resize/resizeHandle.js";

export function renderTable(instance) {
	const tableBody = instance.tableBody;

	if (!instance.inputBound) {
		tableBody.addEventListener("input", (event) => {
			const cell = event.target;

			if (!cell.classList || !cell.classList.contains("excel-cell")) {
				return;
			}

			const row = Number(cell.dataset.row);
			const col = Number(cell.dataset.col);

			if (!Number.isFinite(row) || !Number.isFinite(col) || row < 1 || col < 1) {
				return;
			}

			setCellValue(instance.state, row, col, cell.textContent);
			updateCellDelayed(instance, row, col, cell.textContent);
		});
		instance.inputBound = true;
	}

	const existingHandle = instance.spreadsheet.querySelector(".excel-resize-handle");
	if (existingHandle) {
		existingHandle.remove();
	}

	tableBody.innerHTML = "";

	for (let row = 0; row <= instance.state.rows; row++) {
		const tr = document.createElement("tr");

		for (let col = 0; col <= instance.state.columns; col++) {
			const cell = document.createElement("td");
			cell.id = getCellHtmlId(instance.uid, row, col);
			cell.classList.add("excel-cell");
			cell.dataset.row = String(row);
			cell.dataset.col = String(col);

			if (row === 0 || col === 0) {
				cell.classList.add("excel-header-cell");
				cell.contentEditable = "false";
			} else {
				cell.contentEditable = "true";
			}

			cell.textContent = getDisplayValue(instance, row, col);
			tr.appendChild(cell);
		}

		tableBody.appendChild(tr);
	}

	addResizeHandle(instance);
}

function getDisplayValue(instance, row, col) {
	if (row === 0 && col === 0) {
		return "";
	}

	if (row === 0) {
		return getColumnName(col - 1);
	}

	if (col === 0) {
		return String(row);
	}

	return getCellValue(instance.state, row, col);
}
