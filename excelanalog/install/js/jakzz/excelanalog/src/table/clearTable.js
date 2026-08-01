import {
	DEFAULT_COLUMNS,
	DEFAULT_ROWS,
} from "../state.js";
import { saveTable } from "../network/api.js";
import { renderTable } from "./renderTable.js";

export function addListenerClearTable(instance) {
	if (instance.clearBound) {
		return;
	}

	instance.clearButton.addEventListener("click", (event) => {
		event.preventDefault();

		const confirmMessage = instance.wrapper.dataset.excelClearConfirm;
		if (confirmMessage && !window.confirm(confirmMessage)) {
			return;
		}

		instance.state.rows = DEFAULT_ROWS;
		instance.state.columns = DEFAULT_COLUMNS;
		instance.state.cells = {};

		saveTable(instance);
		renderTable(instance);
	});

	instance.clearBound = true;
}
