import "./styles/table.css";

import { createState } from "./state.js";
import { loadTable, saveTable } from "./network/api.js";
import { renderTable } from "./table/renderTable.js";
import { addListenerClearTable } from "./table/clearTable.js";
import { bindGlobalResizeListeners } from "./resize/resizeMove.js";

BX.jakzz = BX.jakzz || {};
BX.jakzz.excelanalog = BX.jakzz.excelanalog || {};

BX.ready(function () {
	const wrappers = document.querySelectorAll(".excel-table-wrapper[data-excel-table='Y']");

	wrappers.forEach((wrapper) => {
		if (wrapper.dataset.excelInitialized === "Y") {
			return;
		}

		wrapper.dataset.excelInitialized = "Y";
		BX.jakzz.excelanalog.init(wrapper);
	});
});

BX.jakzz.excelanalog.init = function (wrapper) {
	if (!wrapper) {
		return;
	}

	try {
		const instance = {
			uid: wrapper.dataset.excelUid || "",
			wrapper,
			spreadsheet: wrapper.querySelector(".excel-spreadsheet"),
			tableBody: wrapper.querySelector(".excel-table-body"),
			clearButton: wrapper.querySelector(".excel-clear-button"),
			preview: wrapper.querySelector(".excel-resize-preview"),
			hiddenInput: wrapper.querySelector(".excel-table-value"),
			state: createState(),
			saveTimeout: null,
			inputBound: false,
			clearBound: false,
		};

		if (
			!instance.spreadsheet ||
			!instance.tableBody ||
			!instance.clearButton ||
			!instance.preview ||
			!instance.hiddenInput
		) {
			console.error("ExcelAnalog: неполная разметка свойства");
			return;
		}

		bindGlobalResizeListeners();
		loadTable(instance);
		renderTable(instance);
		addListenerClearTable(instance);
	} catch (error) {
		console.error("Ошибка при инициализации таблицы:", error);
	}
};

export { renderTable, loadTable, saveTable };
